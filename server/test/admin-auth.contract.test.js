const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomBytes, randomUUID } = require("node:crypto");
const {
  after,
  before,
  test,
} = require("node:test");
const mongoose = require("mongoose");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = randomBytes(32).toString("hex");
process.env.JWT_REFRESH_SECRET = randomBytes(32).toString("hex");
process.env.ADMIN_ACCESS_TOKEN_SECRET = randomBytes(32).toString("hex");
process.env.ADMIN_REFRESH_TOKEN_SECRET = randomBytes(32).toString("hex");

const app = require("../src/app");
const Admin = require("../src/models/Admin");
const AdminSession = require("../src/models/AdminSession");
const Order = require("../src/models/Order");
const Product = require("../src/models/Product");
const Category = require("../src/models/Category");
const {
  hashRefreshToken,
  issueAdminTokens,
} = require("../src/lib/adminTokens");
const { close, getCookie, listen, requestJson } = require("./helpers/http");
const {
  stubAdminDataModels,
  stubAdminModels,
  stubCatalogModels,
} = require("./helpers/modelStubs");

const ADMIN_LOGIN = "root.admin";
const ADMIN_PASSWORD = "admin-contract-password";
const ADMIN_ID = "507f1f77bcf86cd799439011";
const ADMIN_ISSUER = "pawsshop-admin-auth";

const ADMIN_DATA_REQUESTS = [
  { method: "GET", path: "/api/admin/stats" },
  { method: "GET", path: "/api/admin/stats/monthly" },
  { method: "GET", path: "/api/admin/stats/categories" },
  { method: "GET", path: "/api/admin/orders" },
  {
    method: "PATCH",
    path: `/api/admin/orders/${ADMIN_ID}/status`,
    body: { status: "processing" },
  },
  { method: "GET", path: "/api/admin/recent-orders" },
  { method: "GET", path: "/api/admin/recent-users" },
  { method: "POST", path: "/api/admin/fix-guest-status" },
];

const CATALOG_WRITE_REQUESTS = [
  {
    method: "POST",
    path: "/api/admin/products",
    body: {
      slug: "contract-product",
      title: { ru: "Test", uk: "Test" },
      category: "dogs",
      variants: [],
    },
  },
  {
    method: "PUT",
    path: `/api/admin/products/${ADMIN_ID}`,
    body: { title: { ru: "Updated", uk: "Updated" } },
  },
  { method: "DELETE", path: `/api/admin/products/${ADMIN_ID}` },
  {
    method: "POST",
    path: "/api/admin/categories",
    body: {
      slug: "contract-category",
      name: { ru: "Test", uk: "Test" },
      subcategories: [],
    },
  },
  {
    method: "PUT",
    path: "/api/admin/categories/contract-category",
    body: { name: { ru: "Updated", uk: "Updated" } },
  },
  { method: "DELETE", path: "/api/admin/categories/contract-category" },
];

const PUBLIC_CATALOG_READS = [
  { path: "/api/products" },
  { path: `/api/products/${ADMIN_ID}` },
  { path: "/api/products/slug/contract-product" },
  { path: "/api/categories" },
  { path: "/api/categories/contract-category" },
];

let server;
let baseUrl;

before(async () => {
  assert.equal(mongoose.connection.readyState, 0);
  ({ server, baseUrl } = await listen(app));
});

after(async () => {
  await close(server);
});

async function addAdmin(models, options = {}) {
  const admin = new Admin({
    _id: options.id || ADMIN_ID,
    login: options.login || ADMIN_LOGIN,
    passwordHash: await bcrypt.hash(options.password || ADMIN_PASSWORD, 4),
    isActive: options.isActive !== false,
  });

  models.admins.set(String(admin._id), admin);
  return admin;
}

async function loginRequest(password = ADMIN_PASSWORD, login = ADMIN_LOGIN) {
  return requestJson(baseUrl, "/api/admin/auth/login", {
    method: "POST",
    body: { login, password },
  });
}

function cookieToken(response, name) {
  const cookie = getCookie(response, name);
  return cookie ? cookie.slice(cookie.indexOf("=") + 1) : null;
}

function adminAccessJwt(options = {}) {
  const payload = {
    sessionId: randomUUID(),
    tokenType: options.tokenType || "admin-access",
    jti: randomUUID(),
  };
  const signOptions = {
    algorithm: "HS256",
    issuer: options.issuer || ADMIN_ISSUER,
    audience: options.audience || "pawsshop-admin-access",
    subject: options.subject || ADMIN_ID,
  };

  if (options.expired) {
    signOptions.expiresIn = -1;
  } else {
    signOptions.expiresIn = "15m";
  }

  return jwt.sign(
    payload,
    process.env.ADMIN_ACCESS_TOKEN_SECRET,
    signOptions,
  );
}

async function createAdminSessionCredentials(models) {
  const admin = await addAdmin(models);
  const sessionId = randomUUID();
  const tokens = issueAdminTokens(admin._id, sessionId);
  const session = new AdminSession({
    adminId: admin._id,
    sessionId,
    refreshTokenHash: hashRefreshToken(tokens.refreshToken),
    expiresAt: tokens.refreshExpiresAt,
  });

  models.sessions.set(sessionId, session);

  return {
    admin,
    session,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    accessCookie: `adminAccessToken=${tokens.accessToken}`,
    refreshCookie: `adminRefreshToken=${tokens.refreshToken}`,
  };
}

test("admin login issues scoped cookies and returns only the safe DTO", async (t) => {
  const models = stubAdminModels(t);
  const admin = await addAdmin(models);
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";

  let response;
  let body;
  try {
    ({ response, body } = await loginRequest());
  } finally {
    process.env.NODE_ENV = previousNodeEnv;
  }

  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(body.admin).sort(), ["id", "isActive", "login", "role"]);
  assert.deepEqual(body.admin, {
    id: String(admin._id),
    login: ADMIN_LOGIN,
    role: "admin",
    isActive: true,
  });
  assert.equal(Object.hasOwn(body, "accessToken"), false);
  assert.equal(Object.hasOwn(body, "refreshToken"), false);
  assert.equal(Object.hasOwn(body.admin, "passwordHash"), false);

  const accessCookie = response.headers.getSetCookie().find((cookie) => (
    cookie.startsWith("adminAccessToken=")
  ));
  const refreshCookie = response.headers.getSetCookie().find((cookie) => (
    cookie.startsWith("adminRefreshToken=")
  ));

  for (const cookie of [accessCookie, refreshCookie]) {
    assert.ok(cookie);
    assert.match(cookie, /;\s*HttpOnly/i);
    assert.match(cookie, /;\s*Secure/i);
    assert.match(cookie, /;\s*SameSite=Lax/i);
    assert.match(cookie, /;\s*Path=\/api\/admin(?:;|$)/i);
    assert.doesNotMatch(cookie, /;\s*Domain=/i);
  }

  const accessClaims = jwt.decode(cookieToken(response, "adminAccessToken"));
  const refreshClaims = jwt.decode(cookieToken(response, "adminRefreshToken"));
  assert.equal(accessClaims.sub, String(admin._id));
  assert.equal(accessClaims.tokenType, "admin-access");
  assert.equal(accessClaims.iss, ADMIN_ISSUER);
  assert.equal(accessClaims.aud, "pawsshop-admin-access");
  assert.ok(accessClaims.jti);
  assert.ok(accessClaims.exp);
  assert.equal(refreshClaims.sub, String(admin._id));
  assert.equal(refreshClaims.sessionId, accessClaims.sessionId);
  assert.equal(refreshClaims.tokenType, "admin-refresh");
  assert.equal(refreshClaims.aud, "pawsshop-admin-refresh");
  assert.ok(refreshClaims.jti);
  assert.ok(refreshClaims.exp);

  const me = await requestJson(baseUrl, "/api/admin/auth/me", {
    headers: { Cookie: getCookie(response, "adminAccessToken") },
  });

  assert.equal(me.response.status, 200);
  assert.deepEqual(Object.keys(me.body.admin).sort(), ["id", "isActive", "login", "role"]);
  assert.equal(me.body.admin.id, String(admin._id));
});

test("admin login gives the same credentials error for a wrong password and unknown login", async (t) => {
  const models = stubAdminModels(t);
  await addAdmin(models);

  const wrongPassword = await loginRequest("wrong-password");
  const unknownLogin = await loginRequest(ADMIN_PASSWORD, "unknown-admin");

  assert.equal(wrongPassword.response.status, 401);
  assert.equal(unknownLogin.response.status, 401);
  assert.deepEqual(wrongPassword.body, unknownLogin.body);
});

test("inactive administrator cannot log in", async (t) => {
  const models = stubAdminModels(t);
  await addAdmin(models, { isActive: false });

  const { response, body } = await loginRequest();

  assert.equal(response.status, 401);
  assert.deepEqual(body, { message: "Неверный логин или пароль" });
});

test("admin login fails safely when required admin JWT secrets are missing", async (t) => {
  const models = stubAdminModels(t);
  await addAdmin(models);
  const accessSecret = process.env.ADMIN_ACCESS_TOKEN_SECRET;
  const refreshSecret = process.env.ADMIN_REFRESH_TOKEN_SECRET;
  delete process.env.ADMIN_ACCESS_TOKEN_SECRET;
  delete process.env.ADMIN_REFRESH_TOKEN_SECRET;

  let response;
  let body;
  try {
    ({ response, body } = await loginRequest());
  } finally {
    process.env.ADMIN_ACCESS_TOKEN_SECRET = accessSecret;
    process.env.ADMIN_REFRESH_TOKEN_SECRET = refreshSecret;
  }

  assert.equal(response.status, 503);
  assert.deepEqual(body, { message: "Административная авторизация не настроена" });
  assert.equal(models.sessions.size, 0);
});

test("adminAuth requires adminAccessToken and rejects damaged, expired, and customer tokens", async (t) => {
  stubAdminModels(t);

  const noCookie = await requestJson(baseUrl, "/api/admin/auth/me");
  const customerAccess = jwt.sign(
    { userId: ADMIN_ID, email: "customer@example.invalid" },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
  const customerCookie = await requestJson(baseUrl, "/api/admin/auth/me", {
    headers: { Cookie: `accessToken=${customerAccess}` },
  });
  const customerTokenInAdminCookie = await requestJson(baseUrl, "/api/admin/auth/me", {
    headers: { Cookie: `adminAccessToken=${customerAccess}` },
  });
  const damagedToken = `${adminAccessJwt()}x`;
  const damaged = await requestJson(baseUrl, "/api/admin/auth/me", {
    headers: { Cookie: `adminAccessToken=${damagedToken}` },
  });
  const expired = await requestJson(baseUrl, "/api/admin/auth/me", {
    headers: { Cookie: `adminAccessToken=${adminAccessJwt({ expired: true })}` },
  });
  const wrongType = await requestJson(baseUrl, "/api/admin/auth/me", {
    headers: {
      Cookie: `adminAccessToken=${adminAccessJwt({ tokenType: "admin-refresh" })}`,
    },
  });
  const wrongAudience = await requestJson(baseUrl, "/api/admin/auth/me", {
    headers: {
      Cookie: `adminAccessToken=${adminAccessJwt({ audience: "pawsshop-customer-access" })}`,
    },
  });

  for (const { response } of [
    noCookie,
    customerCookie,
    customerTokenInAdminCookie,
    damaged,
    expired,
    wrongType,
    wrongAudience,
  ]) {
    assert.equal(response.status, 401);
  }
});

test("all admin data routes reject anonymous requests before controller calls", async (t) => {
  stubAdminModels(t);
  const calls = stubAdminDataModels(t);

  for (const { method, path, body } of ADMIN_DATA_REQUESTS) {
    const { response } = await requestJson(baseUrl, path, { method, body });

    assert.equal(response.status, 401, `${method} ${path} should require admin auth`);
  }

  assert.deepEqual(calls, {
    countUsers: 0,
    countOrders: 0,
    aggregateOrders: 0,
    findOrders: 0,
    findUsers: 0,
    updateOrderStatus: 0,
    updateManyOrders: 0,
  });
});

test("customer access and refresh tokens cannot access any admin data route", async (t) => {
  stubAdminModels(t);
  stubAdminDataModels(t);

  const customerAccess = jwt.sign(
    { userId: ADMIN_ID, email: "customer@example.invalid" },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
  const customerRefresh = jwt.sign(
    { userId: ADMIN_ID, email: "customer@example.invalid" },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "30d" },
  );
  const customerCookies = [
    `accessToken=${customerAccess}; refreshToken=${customerRefresh}`,
    `adminAccessToken=${customerAccess}`,
    `adminAccessToken=${customerRefresh}`,
  ];

  for (const cookie of customerCookies) {
    for (const { method, path, body } of ADMIN_DATA_REQUESTS) {
      const { response } = await requestJson(baseUrl, path, {
        method,
        headers: { Cookie: cookie },
        body,
      });

      assert.equal(response.status, 401, `${method} ${path} should reject customer tokens`);
    }
  }
});

test("a valid admin access token passes adminAuth for data routes", async (t) => {
  const models = stubAdminModels(t);
  const calls = stubAdminDataModels(t);
  const credentials = await createAdminSessionCredentials(models);

  const { response } = await requestJson(baseUrl, "/api/admin/stats", {
    headers: { Cookie: credentials.accessCookie },
  });

  assert.equal(response.status, 200);
  assert.equal(calls.countUsers, 1);
  assert.equal(calls.countOrders, 1);
});

test("revoked and expired admin sessions cannot access data routes", async (t) => {
  const models = stubAdminModels(t);
  stubAdminDataModels(t);
  const credentials = await createAdminSessionCredentials(models);

  credentials.session.revokedAt = new Date();
  const revoked = await requestJson(baseUrl, "/api/admin/stats", {
    headers: { Cookie: credentials.accessCookie },
  });
  assert.equal(revoked.response.status, 401);

  credentials.session.revokedAt = null;
  credentials.session.expiresAt = new Date(Date.now() - 1000);
  const expired = await requestJson(baseUrl, "/api/admin/stats", {
    headers: { Cookie: credentials.accessCookie },
  });
  assert.equal(expired.response.status, 401);
});

test("unauthorized admin mutations do not call their controllers", async (t) => {
  stubAdminModels(t);
  const calls = stubAdminDataModels(t);
  t.mock.method(console, "log", () => {});

  const statusUpdate = await requestJson(
    baseUrl,
    `/api/admin/orders/${ADMIN_ID}/status`,
    { method: "PATCH", body: { status: "processing" } },
  );
  const guestStatusFix = await requestJson(baseUrl, "/api/admin/fix-guest-status", {
    method: "POST",
  });

  assert.equal(statusUpdate.response.status, 401);
  assert.equal(guestStatusFix.response.status, 401);
  assert.equal(calls.updateOrderStatus, 0);
  assert.equal(calls.findOrders, 0);
  assert.equal(calls.updateManyOrders, 0);
});

test("catalog write routes reject anonymous and customer-token requests without mutations", async (t) => {
  stubAdminModels(t);
  const calls = stubCatalogModels(t);
  const customerAccess = jwt.sign(
    { userId: ADMIN_ID, email: "customer@example.invalid" },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
  const customerRefresh = jwt.sign(
    { userId: ADMIN_ID, email: "customer@example.invalid" },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "30d" },
  );
  const customerCookies = [
    `accessToken=${customerAccess}; refreshToken=${customerRefresh}`,
    `adminAccessToken=${customerAccess}`,
    `adminAccessToken=${customerRefresh}`,
  ];

  for (const { method, path, body } of CATALOG_WRITE_REQUESTS) {
    const { response } = await requestJson(baseUrl, path, { method, body });
    assert.equal(response.status, 401, `${method} ${path} should reject anonymous access`);
  }

  for (const cookie of customerCookies) {
    for (const { method, path, body } of CATALOG_WRITE_REQUESTS) {
      const { response } = await requestJson(baseUrl, path, {
        method,
        headers: { Cookie: cookie },
        body,
      });

      assert.equal(response.status, 401, `${method} ${path} should reject customer tokens`);
    }
  }

  assert.equal(calls.createProduct, 0);
  assert.equal(calls.updateProduct, 0);
  assert.equal(calls.deleteProduct, 0);
  assert.equal(calls.createCategory, 0);
  assert.equal(calls.updateCategory, 0);
  assert.equal(calls.deleteCategory, 0);
});

test("a valid admin access token can execute catalog write routes", async (t) => {
  const adminModels = stubAdminModels(t);
  const calls = stubCatalogModels(t);
  const credentials = await createAdminSessionCredentials(adminModels);
  const responses = [];

  for (const { method, path, body } of CATALOG_WRITE_REQUESTS) {
    const { response } = await requestJson(baseUrl, path, {
      method,
      headers: { Cookie: credentials.accessCookie },
      body,
    });
    responses.push(response.status);
  }

  assert.deepEqual(responses, [201, 200, 200, 201, 200, 200]);
  assert.equal(calls.createProduct, 1);
  assert.equal(calls.updateProduct, 1);
  assert.equal(calls.deleteProduct, 1);
  assert.equal(calls.createCategory, 1);
  assert.equal(calls.updateCategory, 1);
  assert.equal(calls.deleteCategory, 1);
});

test("public product and category GET routes remain accessible", async (t) => {
  stubCatalogModels(t);

  for (const { path } of PUBLIC_CATALOG_READS) {
    const { response } = await requestJson(baseUrl, path);
    assert.equal(response.status, 200, `GET ${path} should remain public`);
  }
});

test("admin refresh rejects a customer refresh JWT", async () => {
  const customerRefresh = jwt.sign(
    { userId: ADMIN_ID, email: "customer@example.invalid" },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "30d" },
  );

  const { response } = await requestJson(baseUrl, "/api/admin/auth/refresh", {
    method: "POST",
    headers: { Cookie: `adminRefreshToken=${customerRefresh}` },
  });

  assert.equal(response.status, 401);
});

test("admin refresh rotates the stored refresh-token hash", async (t) => {
  const models = stubAdminModels(t);
  await addAdmin(models);
  const login = await loginRequest();
  const oldRefreshToken = cookieToken(login.response, "adminRefreshToken");

  const refreshed = await requestJson(baseUrl, "/api/admin/auth/refresh", {
    method: "POST",
    headers: { Cookie: getCookie(login.response, "adminRefreshToken") },
  });
  const newRefreshToken = cookieToken(refreshed.response, "adminRefreshToken");
  const session = [...models.sessions.values()][0];

  assert.equal(refreshed.response.status, 200);
  assert.ok(newRefreshToken);
  assert.notEqual(newRefreshToken, oldRefreshToken);
  assert.equal(session.refreshTokenHash, hashRefreshToken(newRefreshToken));
  assert.equal(session.revokedAt, null);
});

test("reused refresh tokens are rejected without revoking the rotated session", async (t) => {
  const models = stubAdminModels(t);
  await addAdmin(models);
  const login = await loginRequest();
  const oldRefreshCookie = getCookie(login.response, "adminRefreshToken");

  const firstRefresh = await requestJson(baseUrl, "/api/admin/auth/refresh", {
    method: "POST",
    headers: { Cookie: oldRefreshCookie },
  });
  const session = [...models.sessions.values()][0];
  const activeHash = session.refreshTokenHash;
  const replay = await requestJson(baseUrl, "/api/admin/auth/refresh", {
    method: "POST",
    headers: { Cookie: oldRefreshCookie },
  });

  assert.equal(firstRefresh.response.status, 200);
  assert.equal(replay.response.status, 401);
  assert.equal(session.refreshTokenHash, activeHash);
  assert.equal(session.revokedAt, null);
});

test("concurrent refresh requests rotate once and do not revoke the winner", async (t) => {
  const models = stubAdminModels(t);
  await addAdmin(models);
  const login = await loginRequest();
  const oldRefreshCookie = getCookie(login.response, "adminRefreshToken");

  const results = await Promise.all([
    requestJson(baseUrl, "/api/admin/auth/refresh", {
      method: "POST",
      headers: { Cookie: oldRefreshCookie },
    }),
    requestJson(baseUrl, "/api/admin/auth/refresh", {
      method: "POST",
      headers: { Cookie: oldRefreshCookie },
    }),
  ]);
  const successful = results.filter(({ response }) => response.status === 200);
  const rejected = results.filter(({ response }) => response.status === 401);
  const session = [...models.sessions.values()][0];

  assert.equal(successful.length, 1);
  assert.equal(rejected.length, 1);
  assert.equal(session.revokedAt, null);
  assert.equal(
    session.refreshTokenHash,
    hashRefreshToken(cookieToken(successful[0].response, "adminRefreshToken")),
  );
});

test.todo("MongoDB permits only one winner when two requests rotate the same refresh token");

test("logout revokes the session with a valid access token and stale refresh token", async (t) => {
  const models = stubAdminModels(t);
  const credentials = await createAdminSessionCredentials(models);
  const rotatedTokens = issueAdminTokens(
    credentials.admin._id,
    credentials.session.sessionId,
  );
  credentials.session.refreshTokenHash = hashRefreshToken(rotatedTokens.refreshToken);
  credentials.session.expiresAt = rotatedTokens.refreshExpiresAt;

  assert.notEqual(
    credentials.session.refreshTokenHash,
    hashRefreshToken(credentials.refreshToken),
  );

  const logout = await requestJson(baseUrl, "/api/admin/auth/logout", {
    method: "POST",
    headers: {
      Cookie: [
        credentials.accessCookie,
        credentials.refreshCookie,
      ].join("; "),
    },
  });

  assert.equal(logout.response.status, 200);
  assert.ok(credentials.session.revokedAt instanceof Date);
});

test("logout revokes the session using only a valid stale admin refresh token", async (t) => {
  const models = stubAdminModels(t);
  const credentials = await createAdminSessionCredentials(models);
  const rotatedTokens = issueAdminTokens(
    credentials.admin._id,
    credentials.session.sessionId,
  );
  credentials.session.refreshTokenHash = hashRefreshToken(rotatedTokens.refreshToken);
  credentials.session.expiresAt = rotatedTokens.refreshExpiresAt;

  const logout = await requestJson(baseUrl, "/api/admin/auth/logout", {
    method: "POST",
    headers: { Cookie: credentials.refreshCookie },
  });

  assert.equal(logout.response.status, 200);
  assert.ok(credentials.session.revokedAt instanceof Date);
});

test("logout rejects an invalid refresh token, clears admin cookies, and leaves session active", async (t) => {
  const models = stubAdminModels(t);
  const credentials = await createAdminSessionCredentials(models);

  const logout = await requestJson(baseUrl, "/api/admin/auth/logout", {
    method: "POST",
    headers: { Cookie: "adminRefreshToken=not-a-valid-jwt" },
  });

  assert.equal(logout.response.status, 401);
  assert.ok(logout.response.headers.getSetCookie().some((cookie) => (
    cookie.startsWith("adminAccessToken=") && /Expires=/i.test(cookie)
  )));
  assert.ok(logout.response.headers.getSetCookie().some((cookie) => (
    cookie.startsWith("adminRefreshToken=") && /Expires=/i.test(cookie)
  )));
  assert.equal(credentials.session.revokedAt, null);
});

test("logout does not report success when the verified token has no session", async (t) => {
  const models = stubAdminModels(t);
  const credentials = await createAdminSessionCredentials(models);
  models.sessions.delete(credentials.session.sessionId);

  const logout = await requestJson(baseUrl, "/api/admin/auth/logout", {
    method: "POST",
    headers: { Cookie: credentials.accessCookie },
  });

  assert.equal(logout.response.status, 401);
  assert.ok(logout.response.headers.getSetCookie().some((cookie) => (
    cookie.startsWith("adminAccessToken=") && /Expires=/i.test(cookie)
  )));
  assert.ok(logout.response.headers.getSetCookie().some((cookie) => (
    cookie.startsWith("adminRefreshToken=") && /Expires=/i.test(cookie)
  )));
});

test("customer access and refresh tokens cannot revoke an admin session", async (t) => {
  const models = stubAdminModels(t);
  const credentials = await createAdminSessionCredentials(models);
  const customerAccess = jwt.sign(
    { userId: ADMIN_ID, email: "customer@example.invalid" },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
  const customerRefresh = jwt.sign(
    { userId: ADMIN_ID, email: "customer@example.invalid" },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "30d" },
  );

  const logout = await requestJson(baseUrl, "/api/admin/auth/logout", {
    method: "POST",
    headers: {
      Cookie: `adminAccessToken=${customerAccess}; adminRefreshToken=${customerRefresh}`,
    },
  });

  assert.equal(logout.response.status, 401);
  assert.equal(credentials.session.revokedAt, null);
  assert.ok(logout.response.headers.getSetCookie().some((cookie) => (
    cookie.startsWith("adminAccessToken=") && /Expires=/i.test(cookie)
  )));
  assert.ok(logout.response.headers.getSetCookie().some((cookie) => (
    cookie.startsWith("adminRefreshToken=") && /Expires=/i.test(cookie)
  )));
});

test("logout racing refresh revokes the session regardless of operation order", async (t) => {
  const models = stubAdminModels(t);
  const credentials = await createAdminSessionCredentials(models);
  const cookieHeader = `${credentials.accessCookie}; ${credentials.refreshCookie}`;

  const [refresh, logout] = await Promise.all([
    requestJson(baseUrl, "/api/admin/auth/refresh", {
      method: "POST",
      headers: { Cookie: credentials.refreshCookie },
    }),
    requestJson(baseUrl, "/api/admin/auth/logout", {
      method: "POST",
      headers: { Cookie: cookieHeader },
    }),
  ]);

  assert.ok([200, 401].includes(refresh.response.status));
  assert.equal(logout.response.status, 200);
  assert.ok(credentials.session.revokedAt instanceof Date);
});

test("logout revokes the admin session, clears only admin cookies, and is repeatable", async (t) => {
  const models = stubAdminModels(t);
  const credentials = await createAdminSessionCredentials(models);
  const cookieHeader = [credentials.accessCookie, credentials.refreshCookie].join("; ");
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";

  let logout;
  let repeatedLogout;
  try {
    logout = await requestJson(baseUrl, "/api/admin/auth/logout", {
      method: "POST",
      headers: { Cookie: cookieHeader },
    });
    repeatedLogout = await requestJson(baseUrl, "/api/admin/auth/logout", {
      method: "POST",
      headers: { Cookie: cookieHeader },
    });
  } finally {
    process.env.NODE_ENV = previousNodeEnv;
  }

  assert.equal(logout.response.status, 200);
  assert.equal(repeatedLogout.response.status, 200);
  assert.ok([...models.sessions.values()][0].revokedAt instanceof Date);

  const clearedCookies = logout.response.headers.getSetCookie();
  assert.equal(clearedCookies.length, 2);
  assert.ok(clearedCookies.some((cookie) => (
    cookie.startsWith("adminAccessToken=")
      && /;\s*Path=\/api\/admin(?:;|$)/i.test(cookie)
      && /;\s*HttpOnly/i.test(cookie)
      && /;\s*Secure/i.test(cookie)
      && /;\s*SameSite=Lax/i.test(cookie)
      && /Expires=/i.test(cookie)
  )));
  assert.ok(clearedCookies.some((cookie) => (
    cookie.startsWith("adminRefreshToken=")
      && /;\s*Path=\/api\/admin(?:;|$)/i.test(cookie)
      && /;\s*HttpOnly/i.test(cookie)
      && /;\s*Secure/i.test(cookie)
      && /;\s*SameSite=Lax/i.test(cookie)
      && /Expires=/i.test(cookie)
  )));
  assert.equal(
    logout.response.headers.getSetCookie().some((cookie) => (
      cookie.startsWith("accessToken=") || cookie.startsWith("refreshToken=")
    )),
    false,
  );
});
