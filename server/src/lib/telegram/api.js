function getBotToken(env = process.env) {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  return /^\d+:[\w-]+$/.test(token) ? token : null;
}

function getOrderChat(env = process.env) {
  const token = getBotToken(env);
  const chatId = env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !/^-?[1-9]\d{0,15}$/.test(chatId)) return null;
  return {
    token,
    chatId,
    includeContacts: env.TELEGRAM_INCLUDE_CONTACTS === "true",
    // Existing configurations used a single flag for both sections.
    includeAddress: (env.TELEGRAM_INCLUDE_ADDRESS ?? env.TELEGRAM_INCLUDE_CONTACTS) === "true",
  };
}

async function telegramRequest(token, method, body = {}) {
  let response;
  let data;
  try {
    response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      redirect: "error",
      signal: AbortSignal.timeout(method === "getUpdates" ? 25000 : 10000),
    });
    data = await response.json();
  } catch {
    // A raw fetch error can contain the bot token in the URL.
    throw new Error("Telegram connection failed");
  }
  if (!response.ok || data?.ok !== true) {
    const error = new Error("Telegram request rejected");
    error.status = Number(data?.error_code) || response.status;
    error.retryAfter = Number(data?.parameters?.retry_after) || 0;
    throw error;
  }
  return data.result;
}

function sendMessage({ token, chatId }, text, parseMode) {
  return telegramRequest(token, "sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: parseMode,
    link_preview_options: { is_disabled: true },
    protect_content: true,
  });
}

module.exports = { getBotToken, getOrderChat, telegramRequest, sendMessage };
