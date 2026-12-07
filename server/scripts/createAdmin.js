const path = require("node:path");
const { StringDecoder } = require("node:string_decoder");
const readline = require("node:readline/promises");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Admin = require("../src/models/Admin");

const BOOTSTRAP_COLLECTION = "adminBootstrapLocks";
const BOOTSTRAP_LOCK_ID = "initial-admin";
const BCRYPT_COST = 12;
const BCRYPT_MAX_BYTES = 72;
const LOGIN_PATTERN = /^[a-z0-9._-]+$/;
let ignoreNextLineFeed = false;

class BootstrapError extends Error {
  constructor(message, code) {
    super(message);
    this.name = "BootstrapError";
    this.code = code;
  }
}

function normalizeLogin(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function validateLogin(value) {
  if (typeof value !== "string" || /[\u0000-\u001f\u007f]/.test(value)) {
    throw new BootstrapError(
      "Login должен содержать 3–128 символов: латинские буквы, цифры, точку, дефис или подчёркивание.",
      "INVALID_LOGIN",
    );
  }

  const login = normalizeLogin(value);

  if (login.length < 3 || login.length > 128 || !LOGIN_PATTERN.test(login)) {
    throw new BootstrapError(
      "Login должен содержать 3–128 символов: латинские буквы, цифры, точку, дефис или подчёркивание.",
      "INVALID_LOGIN",
    );
  }

  return login;
}

function validatePassword(password) {
  if (typeof password !== "string") {
    throw new BootstrapError("Пароль должен быть текстом.", "INVALID_PASSWORD");
  }

  const length = Array.from(password).length;
  if (length < 12 || length > 128) {
    throw new BootstrapError(
      "Пароль должен содержать от 12 до 128 символов.",
      "INVALID_PASSWORD",
    );
  }

  if (Buffer.byteLength(password, "utf8") > BCRYPT_MAX_BYTES) {
    throw new BootstrapError(
      "Пароль превышает поддерживаемый bcryptjs предел в 72 байта UTF-8.",
      "INVALID_PASSWORD",
    );
  }

  return password;
}

function validatePasswordConfirmation(password, confirmation) {
  validatePassword(password);
  validatePassword(confirmation);

  if (password !== confirmation) {
    throw new BootstrapError("Пароли не совпадают.", "PASSWORD_MISMATCH");
  }

  return password;
}

function assertHiddenInputSupported(input, output) {
  if (
    !input
    || !output
    || input.isTTY !== true
    || output.isTTY !== true
    || typeof input.setRawMode !== "function"
  ) {
    throw new BootstrapError(
      "Для безопасного ввода пароля требуется интерактивный терминал с поддержкой raw mode.",
      "NO_HIDDEN_INPUT",
    );
  }
}

function promptLine(prompt, signal) {
  const interfaceInstance = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return interfaceInstance
    .question(prompt, { signal })
    .catch((error) => {
      if (signal.aborted || error.name === "AbortError") {
        throw new BootstrapError("Ввод отменён.", "CANCELLED");
      }

      throw error;
    })
    .finally(() => interfaceInstance.close());
}

function promptHidden(prompt, signal) {
  const input = process.stdin;
  const output = process.stdout;
  assertHiddenInputSupported(input, output);

  return new Promise((resolve, reject) => {
    const decoder = new StringDecoder("utf8");
    const previousRawMode = input.isRaw === true;
    let value = "";
    let finished = false;

    const finish = (error) => {
      if (finished) {
        return;
      }

      finished = true;
      input.removeListener("data", onData);
      signal.removeEventListener("abort", onAbort);

      try {
        input.setRawMode(previousRawMode);
      } catch {
        error = error || new BootstrapError(
          "Не удалось восстановить режим терминала.",
          "TERMINAL_ERROR",
        );
      }

      input.pause();
      output.write("\n");

      if (error) {
        reject(error);
      } else {
        resolve(value);
      }
    };

    const onAbort = () => {
      finish(new BootstrapError("Ввод отменён.", "CANCELLED"));
    };

    const onData = (chunk) => {
      const data = Buffer.isBuffer(chunk) ? decoder.write(chunk) : String(chunk);

      for (const character of data) {
        if (ignoreNextLineFeed) {
          ignoreNextLineFeed = false;
          if (character === "\n") {
            continue;
          }
        }

        if (character === "\r" || character === "\n") {
          ignoreNextLineFeed = character === "\r";
          finish();
          return;
        }

        if (character === "\u0003" || character === "\u0004") {
          finish(new BootstrapError("Ввод отменён.", "CANCELLED"));
          return;
        }

        if (character === "\u0008" || character === "\u007f") {
          value = Array.from(value).slice(0, -1).join("");
          continue;
        }

        if (character.charCodeAt(0) < 0x20 || character.charCodeAt(0) === 0x7f) {
          continue;
        }

        value += character;
      }
    };

    output.write(prompt);
    input.on("data", onData);
    signal.addEventListener("abort", onAbort, { once: true });

    try {
      input.setRawMode(true);
      input.resume();
    } catch {
      finish(new BootstrapError(
        "Не удалось включить скрытый ввод в терминале.",
        "NO_HIDDEN_INPUT",
      ));
    }

    if (signal.aborted) {
      onAbort();
    }
  });
}

function isDuplicateKeyError(error) {
  return Boolean(error && error.code === 11000);
}

function isLoginDuplicateKeyError(error) {
  return Boolean(
    error
    && (
      (error.keyPattern && error.keyPattern.login)
      || (error.keyValue && error.keyValue.login)
    ),
  );
}

function isTransactionUnsupported(error) {
  const message = error && typeof error.message === "string"
    ? error.message
    : "";

  return Boolean(
    error
    && (
      error.code === 20
      || error.code === 303
      || error.codeName === "IllegalOperation"
      || /transaction numbers are only allowed|does not support transactions|transactions are not supported/i.test(message)
    ),
  );
}

function safeErrorMessage(error) {
  if (error instanceof BootstrapError) {
    return error.message;
  }

  if (isTransactionUnsupported(error)) {
    return "Безопасный bootstrap требует MongoDB replica set или sharded cluster с поддержкой transactions.";
  }

  if (isDuplicateKeyError(error)) {
    if (isLoginDuplicateKeyError(error)) {
      return "Такой login уже занят.";
    }

    return "Первоначальное создание администратора уже выполнено.";
  }

  return "Не удалось выполнить bootstrap администратора. Проверьте конфигурацию и доступность MongoDB.";
}

async function ensureLoginUniqueIndex() {
  try {
    await Admin.createIndexes();
    const indexes = await Admin.collection.indexes();
    const loginIndex = indexes.find((index) => index.key && index.key.login === 1);

    if (!loginIndex || loginIndex.unique !== true) {
      throw new BootstrapError(
        "В модели Admin отсутствует уникальный индекс login.",
        "LOGIN_INDEX_MISSING",
      );
    }
  } catch (error) {
    if (error instanceof BootstrapError) {
      throw error;
    }

    throw new BootstrapError(
      "Не удалось создать или проверить уникальный индекс login.",
      "LOGIN_INDEX_ERROR",
    );
  }
}

async function verifyTransactionSupport() {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      await Admin.findOne({}).select("_id").session(session);
    }, {
      readConcern: { level: "snapshot" },
      readPreference: "primary",
    });
  } catch (error) {
    if (isTransactionUnsupported(error)) {
      throw new BootstrapError(
        "Безопасный bootstrap требует MongoDB replica set или sharded cluster с поддержкой transactions.",
        "TRANSACTIONS_UNSUPPORTED",
      );
    }

    throw new BootstrapError(
      "Не удалось проверить поддержку MongoDB transactions.",
      "TRANSACTION_CHECK_FAILED",
    );
  } finally {
    await session.endSession();
  }
}

async function ensureBootstrapCollection() {
  try {
    await mongoose.connection.db.createCollection(BOOTSTRAP_COLLECTION);
  } catch (error) {
    if (error.code !== 48 && error.codeName !== "NamespaceExists") {
      throw new BootstrapError(
        "Не удалось подготовить bootstrap marker.",
        "BOOTSTRAP_COLLECTION_ERROR",
      );
    }
  }
}

async function createFirstAdmin(login, passwordHash, dependencies = {}) {
  const AdminModel = dependencies.AdminModel || Admin;
  const connection = dependencies.connection || mongoose.connection;
  const session = await connection.startSession();

  try {
    await session.withTransaction(async () => {
      const existingAdmin = await AdminModel.findOne({})
        .select("_id")
        .session(session);

      if (existingAdmin) {
        throw new BootstrapError(
          "Первоначальное создание администратора уже выполнено.",
          "BOOTSTRAP_COMPLETED",
        );
      }

      const existingLogin = await AdminModel.findOne({ login })
        .select("_id")
        .session(session);

      if (existingLogin) {
        throw new BootstrapError("Такой login уже занят.", "LOGIN_TAKEN");
      }

      try {
        await connection.collection(BOOTSTRAP_COLLECTION).insertOne(
          { _id: BOOTSTRAP_LOCK_ID, createdAt: new Date() },
          { session },
        );
      } catch (error) {
        if (isDuplicateKeyError(error)) {
          throw new BootstrapError(
            "Первоначальное создание администратора уже выполнено.",
            "BOOTSTRAP_COMPLETED",
          );
        }

        throw error;
      }

      const admin = new AdminModel({
        login,
        passwordHash,
        role: "admin",
        isActive: true,
      });

      await admin.save({ session });
    }, {
      readConcern: { level: "snapshot" },
      writeConcern: { w: "majority" },
      readPreference: "primary",
    });

    return "created";
  } catch (error) {
    if (error instanceof BootstrapError) {
      throw error;
    }

    if (isTransactionUnsupported(error)) {
      throw new BootstrapError(
        "Безопасный bootstrap требует MongoDB replica set или sharded cluster с поддержкой transactions.",
        "TRANSACTIONS_UNSUPPORTED",
      );
    }

    if (isDuplicateKeyError(error)) {
      if (isLoginDuplicateKeyError(error)) {
        throw new BootstrapError("Такой login уже занят.", "LOGIN_TAKEN");
      }

      throw new BootstrapError(
        "Первоначальное создание администратора уже выполнено.",
        "BOOTSTRAP_COMPLETED",
      );
    }

    throw new BootstrapError(
      "Не удалось атомарно создать администратора.",
      "ADMIN_CREATE_FAILED",
    );
  } finally {
    await session.endSession();
  }
}

async function main() {
  dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

  const mongoUri = process.env.MONGO_URI;
  if (typeof mongoUri !== "string" || !mongoUri.trim()) {
    throw new BootstrapError("В server/.env не задан MONGO_URI.", "MONGO_URI_MISSING");
  }

  assertHiddenInputSupported(process.stdin, process.stdout);

  const abortController = new AbortController();
  const onInterrupt = () => abortController.abort();
  process.once("SIGINT", onInterrupt);

  try {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10_000 });
    } catch {
      throw new BootstrapError(
        "Не удалось подключиться к MongoDB, указанной в MONGO_URI.",
        "MONGO_CONNECTION_ERROR",
      );
    }

    const existingAdmin = await Admin.findOne({}).select("_id");
    if (existingAdmin) {
      console.log("Первоначальное создание администратора уже выполнено.");
      return;
    }

    await ensureLoginUniqueIndex();
    await verifyTransactionSupport();

    const login = validateLogin(await promptLine("Login администратора: ", abortController.signal));
    const occupiedLogin = await Admin.findOne({ login }).select("_id");
    if (occupiedLogin) {
      throw new BootstrapError("Такой login уже занят.", "LOGIN_TAKEN");
    }

    const password = validatePassword(
      await promptHidden("Пароль: ", abortController.signal),
    );
    const passwordConfirmation = await promptHidden(
      "Повторите пароль: ",
      abortController.signal,
    );
    validatePasswordConfirmation(password, passwordConfirmation);

    let passwordHash;
    try {
      passwordHash = await bcrypt.hash(password, BCRYPT_COST);
    } catch {
      throw new BootstrapError("Не удалось безопасно обработать пароль.", "BCRYPT_ERROR");
    }

    await ensureBootstrapCollection();

    try {
      await createFirstAdmin(login, passwordHash);
      console.log("Первоначальный администратор успешно создан.");
    } catch (error) {
      if (error.code === "BOOTSTRAP_COMPLETED") {
        console.log("Первоначальное создание администратора уже выполнено.");
        return;
      }

      throw error;
    }
  } finally {
    process.removeListener("SIGINT", onInterrupt);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`Ошибка bootstrap: ${safeErrorMessage(error)}`);
    process.exitCode = 1;
  });
}

module.exports = {
  assertHiddenInputSupported,
  createFirstAdmin,
  isDuplicateKeyError,
  isLoginDuplicateKeyError,
  normalizeLogin,
  safeErrorMessage,
  validateLogin,
  validatePassword,
  validatePasswordConfirmation,
};
