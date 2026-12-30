const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const { validateProduction } = require("../src/config/production");
const { listen, close } = require("./helpers/http");

const secret = () => randomBytes(32).toString("hex");
const settings = {
  NODE_ENV: "production",
  RENDER: "true",
  CLIENT_ORIGIN: "https://shop.example",
  ADMIN_ORIGIN: "https://admin.example",
  MONGO_URI: "mongodb+srv://cluster.example/shop",
  JWT_SECRET: secret(),
  JWT_REFRESH_SECRET: secret(),
  ADMIN_ACCESS_TOKEN_SECRET: secret(),
  ADMIN_REFRESH_TOKEN_SECRET: secret(),
};

test("production rejects missing, duplicate or weak keys, invalid origins and insecure database settings", () => {
  validateProduction(settings);
  for (const invalid of [
    { JWT_SECRET: undefined }, { JWT_SECRET: "a".repeat(64) },
    { JWT_SECRET: settings.ADMIN_REFRESH_TOKEN_SECRET },
    { CLIENT_ORIGIN: "*" }, { ADMIN_ORIGIN: "http://admin.example" },
    { CLIENT_ORIGIN: settings.ADMIN_ORIGIN }, { ADMIN_ORIGIN: "https://admin.example/path" },
    { MONGO_URI: "" }, { MONGO_URI: "mongodb://localhost/shop" },
    { MONGO_URI: settings.MONGO_URI + "?tls=false" },
  ]) assert.throws(() => validateProduction({ ...settings, ...invalid }));
});

test("production serves readiness without credentials and limits browser origins", async (t) => {
  Object.assign(process.env, settings);
  const { server, baseUrl } = await listen(require("../src/app"));
  t.after(() => close(server));
  const get = (path, origin) => fetch(baseUrl + "/api/" + path, { headers: { Origin: origin } });
  const health = await get("health", settings.CLIENT_ORIGIN);
  assert.equal(health.status, 503); // No database in this test process.
  assert.equal(health.headers.get("access-control-allow-origin"), settings.CLIENT_ORIGIN);
  assert.equal(health.headers.get("access-control-allow-credentials"), "true");
  assert.match(health.headers.get("cache-control"), /no-store/);
  assert.equal((await get("health", "https://other.example")).status, 403);
  assert.equal((await get("admin/auth/me", settings.CLIENT_ORIGIN)).status, 403);
  assert.equal((await get("admin/auth/me", settings.ADMIN_ORIGIN)).status, 401);
});
