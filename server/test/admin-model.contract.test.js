const assert = require("node:assert/strict");
const { test } = require("node:test");

const Admin = require("../src/models/Admin");
const AdminSession = require("../src/models/AdminSession");

const bcryptHash = `$2b$10$${"a".repeat(53)}`;
const refreshTokenHash = "a".repeat(64);

test("Admin requires a login and bcrypt password hash", () => {
  const admin = new Admin({});
  const error = admin.validateSync();

  assert.ok(error.errors.login);
  assert.ok(error.errors.passwordHash);
});

test("Admin normalizes login and declares a unique login index", () => {
  const admin = new Admin({
    login: "  Store.Admin@Example.Invalid ",
    passwordHash: bcryptHash,
  });
  const loginIndex = Admin.schema.indexes().find(([keys]) => keys.login === 1);

  assert.equal(admin.login, "store.admin@example.invalid");
  assert.equal(admin.validateSync(), undefined);
  assert.equal(Admin.schema.path("login").options.unique, true);
  assert.ok(loginIndex);
  assert.equal(loginIndex[1].unique, true);
});

test("Admin stores only a bcrypt-formatted hash and excludes it from default queries", () => {
  const plaintextAdmin = new Admin({
    login: "store-admin",
    passwordHash: "plain-text-password",
  });
  const hashedAdmin = new Admin({
    login: "store-admin",
    passwordHash: bcryptHash,
  });

  assert.ok(plaintextAdmin.validateSync().errors.passwordHash);
  assert.equal(hashedAdmin.validateSync(), undefined);
  assert.equal(Admin.schema.path("passwordHash").options.select, false);
  assert.equal(Admin.schema.path("password"), undefined);
});

test("Admin defaults to the administrator role and active state", () => {
  const admin = new Admin({
    login: "store-admin",
    passwordHash: bcryptHash,
  });

  assert.equal(admin.role, "admin");
  assert.equal(admin.isActive, true);
  assert.equal(admin.validateSync(), undefined);

  admin.role = "customer";
  assert.ok(admin.validateSync().errors.role);
});

test("Admin schema enables timestamps", () => {
  assert.equal(Admin.schema.options.timestamps, true);
});

test("AdminSession requires its admin reference, identifiers, token hash, and expiry", () => {
  const session = new AdminSession({});
  const error = session.validateSync();

  assert.ok(error.errors.adminId);
  assert.ok(error.errors.sessionId);
  assert.ok(error.errors.refreshTokenHash);
  assert.ok(error.errors.expiresAt);
  assert.equal(AdminSession.schema.path("adminId").options.ref, "Admin");
});

test("AdminSession declares unique session IDs and an admin activity index", () => {
  const sessionIdIndex = AdminSession.schema.indexes().find(([keys]) => keys.sessionId === 1);
  const adminActivityIndex = AdminSession.schema.indexes().find(([keys]) => (
    keys.adminId === 1 && keys.revokedAt === 1 && keys.expiresAt === 1
  ));

  assert.ok(sessionIdIndex);
  assert.equal(sessionIdIndex[1].unique, true);
  assert.ok(adminActivityIndex);
  assert.equal(AdminSession.schema.path("sessionId").options.immutable, true);
});

test("AdminSession stores a hash, not a refresh token", () => {
  const session = new AdminSession({
    adminId: new Admin()._id,
    sessionId: "0123456789abcdef0123456789abcdef",
    refreshTokenHash,
    expiresAt: new Date(Date.now() + 60_000),
  });

  assert.equal(session.validateSync(), undefined);
  assert.equal(session.refreshTokenHash, refreshTokenHash);
  assert.equal(session.refreshToken, undefined);
  assert.equal(session.revokedAt, null);
});

test("AdminSession is inactive after revocation or expiry", () => {
  const activeSession = new AdminSession({
    adminId: new Admin()._id,
    sessionId: "0123456789abcdef0123456789abcdef",
    refreshTokenHash,
    expiresAt: new Date(Date.now() + 60_000),
  });
  const revokedSession = new AdminSession({
    adminId: new Admin()._id,
    sessionId: "1123456789abcdef0123456789abcdef",
    refreshTokenHash,
    expiresAt: new Date(Date.now() + 60_000),
    revokedAt: new Date(),
  });
  const expiredSession = new AdminSession({
    adminId: new Admin()._id,
    sessionId: "2123456789abcdef0123456789abcdef",
    refreshTokenHash,
    expiresAt: new Date(Date.now() - 60_000),
  });

  assert.equal(activeSession.isActive, true);
  assert.equal(revokedSession.isActive, false);
  assert.equal(expiredSession.isActive, false);
});

test("AdminSession schema enables timestamps", () => {
  assert.equal(AdminSession.schema.options.timestamps, true);
});

test.todo("MongoDB unique indexes reject duplicate normalized Admin logins and session IDs");
test.todo("MongoDB populate resolves AdminSession.adminId to the related Admin");
