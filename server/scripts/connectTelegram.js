const { randomBytes } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");
const { getBotToken, telegramRequest, sendMessage } = require("../src/lib/telegram/api");

function privateChat(updates, nonce) {
  for (const { message } of updates) {
    if (
      message?.chat?.type === "private" &&
      message.from?.id === message.chat.id &&
      !message.from?.is_bot &&
      Number.isSafeInteger(message.chat.id) &&
      message.chat.id > 0 &&
      message.text === "/start " + nonce
    ) {
      return String(message.chat.id);
    }
  }
  return null;
}

function saveChatId(file, token, chatId) {
  const source = fs.readFileSync(file, "utf8");
  const env = dotenv.parse(source);
  if (getBotToken(env) !== token || env.TELEGRAM_CHAT_ID || !/^[1-9]\d{0,15}$/.test(chatId)) {
    throw new Error("Configuration changed");
  }
  const line = "TELEGRAM_CHAT_ID=" + chatId;
  const next =
    env.TELEGRAM_CHAT_ID === undefined
      ? source + "\n" + line + "\n"
      : source.replace(/^TELEGRAM_CHAT_ID=[ \t]*$/m, line);
  if (dotenv.parse(next).TELEGRAM_CHAT_ID !== chatId) throw new Error("Missing field");
  fs.writeFileSync(file, next, "utf8");
}

async function connect(envFile = path.resolve(__dirname, "../.env")) {
  const env = dotenv.parse(fs.readFileSync(envFile));
  const token = getBotToken(env);
  if (!token) throw new Error("Missing token");
  if (env.TELEGRAM_CHAT_ID) {
    console.log(
      "Чат уже задан. Для смены получателя сначала очистите TELEGRAM_CHAT_ID в server/.env.",
    );
    return;
  }
  const bot = await telegramRequest(token, "getMe");
  const webhook = await telegramRequest(token, "getWebhookInfo");
  if (webhook.url) {
    console.error("У этого бота уже есть webhook. Создайте отдельного бота для заказов.");
    process.exitCode = 1;
    return;
  }
  const nonce = randomBytes(18).toString("hex");
  console.log("Откройте ссылку в личном Telegram и нажмите «Старт» в течение двух минут.");
  console.log(
    "Не пересылайте ссылку. Чат, открывший её, получит тестовое сообщение и новые заказы.",
  );
  console.log(`https://t.me/${bot.username}?start=${nonce}`);

  const deadline = Date.now() + 120000;
  let offset = 0;
  while (Date.now() < deadline) {
    const timeout = Math.min(15, Math.ceil((deadline - Date.now()) / 1000));
    const updates = await telegramRequest(token, "getUpdates", {
      offset,
      timeout,
      allowed_updates: ["message"],
    });
    if (Date.now() > deadline) break;
    const chatId = privateChat(updates, nonce);
    if (chatId) {
      await sendMessage(
        { token, chatId },
        "🐾 ЛАПКИ SHOP\nТестове повідомлення. Цей чат обрано для нових замовлень.",
      );
      saveChatId(envFile, token, chatId);
      console.log("Чат привязан. Проверьте тестовое сообщение и перезапуск backend.");
      return;
    }
    if (updates.length) offset = updates.at(-1).update_id + 1;
  }
  console.error("Время ожидания истекло. Запустите npm run telegram:connect ещё раз.");
  process.exitCode = 1;
}

if (require.main === module) {
  connect().catch((error) => {
    if (error.message === "Missing token" || error.status === 401 || error.status === 404) {
      console.error("Укажите токен от @BotFather в TELEGRAM_BOT_TOKEN в server/.env.");
    } else if (error.status === 409) {
      console.error(
        "Этот бот уже используется. Остановите другой обработчик или создайте отдельного бота.",
      );
    } else {
      console.error(
        "Не удалось привязать чат. Проверьте связь с Telegram и настройки server/.env.",
      );
    }
    process.exitCode = 1;
  });
}

module.exports = { connect, privateChat, saveChatId };
