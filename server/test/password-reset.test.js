const assert = require("node:assert/strict");
const { test, before, after } = require("node:test");
const { randomBytes } = require("node:crypto");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");

process.env.JWT_SECRET = randomBytes(32).toString("hex");
process.env.JWT_REFRESH_SECRET = randomBytes(32).toString("hex");
Object.assign(process.env, {
  SMTP_HOST: "smtp.example.invalid",
  SMTP_PORT: "587",
  SMTP_USER: "test",
  SMTP_PASS: "test",
  SMTP_FROM: "sender@example.invalid",
});
const app = require("../src/app");
const User = require("../src/models/User");
const { createPasswordMailer } = require("../src/lib/passwordMail");
const { stubModels } = require("./helpers/modelStubs");
const { listen, close, requestJson, getCookie } = require("./helpers/http");

let server, baseUrl;
before(async () => {
  ({ server, baseUrl } = await listen(app));
});
after(() => close(server));
const email = "customer@example.invalid";
const password = "new customer password";
const post = (path, body, cookie) =>
  requestJson(baseUrl, "/api/auth/" + path, {
    method: "POST",
    body,
    headers: cookie ? { Cookie: cookie } : {},
  });

test("SMTP configuration and localized message without network delivery", async (t) => {
  assert.equal(createPasswordMailer({}), null);
  const stream = nodemailer.createTransport({ streamTransport: true, buffer: true });
  t.mock.method(nodemailer, "createTransport", (options) => {
    assert.equal(options.requireTLS, true);
    assert.equal(options.secure, false);
    return stream;
  });
  const message = await createPasswordMailer()(email, "test-password", "uk");
  assert.deepEqual(message.envelope.to, [email]);
  assert.ok(message.message.length);
});

const login = (password) => post("login", { email, password });
const me = (cookie) =>
  requestJson(baseUrl, "/api/auth/me", { headers: { Cookie: cookie } });
const change = (cookie, currentPassword, password) =>
  requestJson(baseUrl, "/api/auth/password", {
    method: "PUT",
    body: { currentPassword, password },
    headers: cookie ? { Cookie: cookie } : {},
  });

async function setup(t) {
  const { users } = stubModels(t);
  const registration = await post("register", {
    email,
    password,
    firstName: "Customer",
  });
  const access = getCookie(registration.response, "accessToken");
  const refresh = getCookie(registration.response, "refreshToken");
  const [user] = users.values();
  t.mock.method(User, "findOneAndUpdate", async (filter, update) => {
    if (update.$set.passwordReset) {
      if (
        filter.email !== email ||
        user.passwordReset?.requestedAt >
          filter.$or[1]["passwordReset.requestedAt"].$lte
      )
        return null;
      user.passwordReset = update.$set.passwordReset;
      return user;
    }
    if (String(filter._id) !== String(user._id) || filter.password !== user.password)
      return null;
    if (
      filter["passwordReset.passwordHash"] &&
      filter["passwordReset.passwordHash"] !== user.passwordReset?.passwordHash
    )
      return null;
    user.password = update.$set.password;
    if (update.$unset.passwordReset) user.passwordReset = undefined;
    user.sessionVersion += update.$inc.sessionVersion;
    return user;
  });
  return { user, access, refresh };
}

test(
  "emailed password becomes permanent on login, and a profile change revokes it",
  { timeout: 12000 },
  async (t) => {
    const { user, access, refresh } = await setup(t);
    const original = user.password;
    const delivered = Promise.withResolvers();
    t.mock.method(nodemailer, "createTransport", () => ({
      sendMail: async (message) => delivered.resolve(message),
    }));
    const request = await post("forgot-password", {
      email: email.toUpperCase(),
      locale: "ru",
    });
    assert.equal(request.response.status, 202);
    assert.deepEqual(request.body, { accepted: true });
    const message = await delivered.promise;
    assert.equal(message.to.address, email);
    assert.match(message.text, /новый пароль/);
    const mailed = message.text.split("\n\n")[1];
    assert.match(mailed, /^[\w-]{20}$/);
    assert.equal(user.password, original);
    assert.ok(await bcrypt.compare(mailed, user.passwordReset.passwordHash));
    assert.equal((await login(password)).response.status, 200);
    assert.equal((await login("wrong-password")).response.status, 401);
    assert.equal((await me(access)).body.user.passwordReset, undefined);

    const first = await login(mailed);
    assert.equal(first.response.status, 200);
    assert.equal(user.passwordReset, undefined);
    assert.equal(user.sessionVersion, 1);
    assert.equal((await me(access)).response.status, 401);
    assert.equal((await post("refresh", undefined, refresh)).response.status, 401);
    assert.equal((await login(password)).response.status, 401);
    assert.equal((await login(mailed)).response.status, 200);
    assert.equal(user.sessionVersion, 1);

    const active = getCookie(first.response, "accessToken");
    const replacement = "my own replacement password";
    assert.equal((await change(null, mailed, replacement)).response.status, 401);
    assert.equal(
      (await change(active, "wrong-password", replacement)).body.code,
      "WRONG_PASSWORD",
    );
    assert.equal((await change(active, mailed, mailed)).body.code, "SAME_PASSWORD");
    assert.equal((await change(active, mailed, "short")).response.status, 400);
    const changed = await change(active, mailed, replacement);
    assert.equal(changed.response.status, 204);
    assert.equal((await me(active)).response.status, 401);
    assert.equal(
      (await me(getCookie(changed.response, "accessToken"))).response.status,
      200,
    );
    assert.equal(
      (await post("refresh", undefined, getCookie(changed.response, "refreshToken")))
        .response.status,
      200,
    );
    assert.equal((await login(mailed)).response.status, 401);
    assert.equal((await login(replacement)).response.status, 200);
  },
);

test("changing the password in profile also cancels unclaimed recovery", async (t) => {
  const { user, access } = await setup(t);
  user.passwordReset = {
    passwordHash: await bcrypt.hash("pending password", 10),
    requestedAt: new Date(),
  };
  const result = await change(access, password, "new profile password");
  assert.equal(result.response.status, 204);
  assert.equal(user.passwordReset, undefined);
  assert.equal((await login("pending password")).response.status, 401);
});

test(
  "failed email delivery cancels only this request and keeps the working password",
  { timeout: 8000 },
  async (t) => {
    const { user } = await setup(t);
    const cleanup = Promise.withResolvers();
    t.mock.method(console, "error", () => {});
    t.mock.method(nodemailer, "createTransport", () => ({
      sendMail: async () => {
        throw new Error("mailbox unavailable");
      },
    }));
    t.mock.method(User, "updateOne", async (filter, update) =>
      cleanup.resolve({ filter, update }),
    );
    const result = await post("forgot-password", { email });
    assert.equal(result.response.status, 202);
    const { filter, update } = await cleanup.promise;
    assert.deepEqual(filter, {
      _id: user._id,
      "passwordReset.passwordHash": user.passwordReset.passwordHash,
    });
    assert.deepEqual(update, { $unset: { passwordReset: 1 } });
    assert.ok(await bcrypt.compare(password, user.password));
  },
);
