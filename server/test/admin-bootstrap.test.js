const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  assertHiddenInputSupported,
  createFirstAdmin,
  isLoginDuplicateKeyError,
  safeErrorMessage,
  normalizeLogin,
  validateLogin,
  validatePassword,
  validatePasswordConfirmation,
} = require("../scripts/createAdmin");

function createQuery(value) {
  return {
    select() {
      return this;
    },
    session() {
      return this;
    },
    then(onFulfilled, onRejected) {
      return Promise.resolve(value).then(onFulfilled, onRejected);
    },
  };
}

function fakeBootstrapDependencies(options = {}) {
  const admins = options.admins || [];
  const markers = new Set(options.markers || []);
  const savedAdmins = [];

  class FakeAdmin {
    constructor(document) {
      Object.assign(this, document);
    }

    static findOne(filter = {}) {
      return createQuery(admins.find((admin) => (
        !filter.login || admin.login === filter.login
      )) || null);
    }

    async save() {
      if (options.saveError) {
        throw options.saveError;
      }

      savedAdmins.push(this);
      return this;
    }
  }

  const connection = {
    async startSession() {
      return {
        async withTransaction(callback) {
          return callback();
        },
        async endSession() {},
      };
    },
    collection() {
      return {
        async insertOne(document) {
          if (markers.has(document._id)) {
            const error = new Error("duplicate key; supplied password must not appear");
            error.code = 11000;
            error.keyPattern = { _id: 1 };
            throw error;
          }

          markers.add(document._id);
        },
      };
    },
  };

  return { AdminModel: FakeAdmin, connection, admins, markers, savedAdmins };
}

test("login is trimmed, lowercased, and limited to the supported characters", () => {
  assert.equal(normalizeLogin("  Admin_Name-1.X  "), "admin_name-1.x");
  assert.equal(validateLogin("  Admin_Name-1.X  "), "admin_name-1.x");
  assert.throws(() => validateLogin("ab"), /3–128/);
  assert.throws(() => validateLogin("admin name"), /3–128/);
  assert.throws(() => validateLogin("администратор"), /3–128/);
  assert.throws(() => validateLogin("admin\u0000"), /3–128/);
  assert.throws(() => validateLogin("a".repeat(129)), /3–128/);
});

test("password validation enforces length without trimming and prevents bcrypt truncation", () => {
  assert.equal(validatePassword("  1234567890"), "  1234567890");
  assert.throws(() => validatePassword("short"), /12 до 128/);
  assert.throws(() => validatePassword("a".repeat(129)), /12 до 128/);
  assert.throws(() => validatePassword("a".repeat(73)), /72 байта UTF-8/);
});

test("password confirmation mismatch does not expose either password", () => {
  const password = "private-admin-password";

  assert.throws(
    () => validatePasswordConfirmation(password, "different-admin-password"),
    (error) => {
      assert.match(error.message, /не совпадают/);
      assert.equal(error.message.includes(password), false);
      assert.equal(error.message.includes("different-admin-password"), false);
      return true;
    },
  );
});

test("hidden password entry refuses a non-interactive terminal", () => {
  assert.throws(
    () => assertHiddenInputSupported(
      { isTTY: false },
      { isTTY: false },
    ),
    /интерактивный терминал/,
  );
});

test("a pre-existing administrator prevents bootstrap and creates no marker", async () => {
  const dependencies = fakeBootstrapDependencies({
    admins: [{ login: "existing-admin" }],
  });

  await assert.rejects(
    createFirstAdmin("new-admin", "bcrypt-hash", dependencies),
    (error) => error.code === "BOOTSTRAP_COMPLETED",
  );

  assert.equal(dependencies.savedAdmins.length, 0);
  assert.equal(dependencies.markers.size, 0);
});

test("duplicate login database errors are classified as an occupied login", async () => {
  const error = new Error("duplicate key; supplied password must not appear");
  error.code = 11000;
  error.keyPattern = { login: 1 };
  const dependencies = fakeBootstrapDependencies({
    saveError: error,
  });

  await assert.rejects(
    createFirstAdmin("new-admin", "bcrypt-hash", dependencies),
    (createError) => createError.code === "LOGIN_TAKEN",
  );

  assert.equal(isLoginDuplicateKeyError(error), true);
});

test("duplicate bootstrap marker safely prevents a second initial admin", async () => {
  const dependencies = fakeBootstrapDependencies({
    markers: ["initial-admin"],
  });

  await assert.rejects(
    createFirstAdmin("new-admin", "bcrypt-hash", dependencies),
    (error) => error.code === "BOOTSTRAP_COMPLETED",
  );

  assert.equal(dependencies.savedAdmins.length, 0);
});

test("duplicate login database errors are reported without exposing their details", async () => {
  const privateValue = "private-password-value";
  const error = new Error(`duplicate login ${privateValue}`);
  error.code = 11000;
  error.keyPattern = { login: 1 };

  const message = safeErrorMessage(error);

  assert.match(message, /login уже занят/);
  assert.equal(message.includes(privateValue), false);
});

test("unsupported transaction errors explicitly require a replica set", () => {
  assert.match(safeErrorMessage({ code: 20 }), /replica set.*sharded cluster/);
});

test.todo("Replica-set integration: index creation and concurrent bootstrap create exactly one Admin");
