const Order = require("../../models/Order");
const { getOrderChat, sendMessage } = require("./api");
const { orderMessage } = require("./orderMessage");

const retryDelays = [10000, 30000, 120000, 600000];

function pendingNotification() {
  const config = getOrderChat();
  if (!config) return undefined;
  const { chatId, includeContacts, includeAddress } = config;
  return { chatId, includeContacts, includeAddress };
}

async function deliverNext(config) {
  const now = Date.now();
  // Claim one saved order. A restart releases the claim after the one-minute lease.
  const order = await Order.findOneAndUpdate(
    {
      "telegramDelivery.chatId": config.chatId,
      "telegramDelivery.nextAttemptAt": { $lte: new Date(now) },
    },
    {
      $set: { "telegramDelivery.nextAttemptAt": new Date(now + 60000) },
      $inc: { "telegramDelivery.attempts": 1 },
    },
    {
      sort: { "telegramDelivery.nextAttemptAt": 1 },
      returnDocument: "after",
      projection: {
        telegramDelivery: 1,
        items: 1,
        total: 1,
        shippingAddress: 1,
        paymentMethod: 1,
      },
      lean: true,
    },
  );
  if (!order) return 5000;

  const {
    attempts,
    includeContacts,
    includeAddress = includeContacts,
  } = order.telegramDelivery;
  const claim = { _id: order._id, "telegramDelivery.attempts": attempts };
  try {
    // Both the original order and the current settings must allow each section.
    const text = orderMessage(order, {
      includeContacts: Boolean(config.includeContacts && includeContacts),
      includeAddress: Boolean(config.includeAddress && includeAddress),
    });
    await sendMessage(config, text, "HTML");
  } catch (error) {
    const wait = Math.max(retryDelays[attempts - 1] || 0, (error.retryAfter || 0) * 1000);
    const permanent = [400, 401, 403, 404].includes(error.status);
    const retry = !permanent && attempts <= retryDelays.length;
    await Order.updateOne(claim, {
      $set: { "telegramDelivery.nextAttemptAt": retry ? new Date(Date.now() + wait) : null },
    });
    console.warn(
      "Telegram order notification",
      String(order._id),
      error.status || "offline",
      retry ? "retry scheduled" : "delivery stopped",
    );
    return error.status === 429 ? Math.max(wait, 1000) : 1100;
  }
  await Order.updateOne(claim, { $unset: { telegramDelivery: 1 } });
  return 1100;
}

function startOrderNotifications() {
  const config = getOrderChat();
  if (!config) {
    if (process.env.TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_CHAT_ID) {
      console.warn("Telegram notifications disabled: check bot token and chat ID.");
    }
    return;
  }

  async function poll() {
    let delay = 10000;
    try {
      delay = await deliverNext(config);
    } catch {
      console.error("Could not update Telegram order queue. Retrying.");
    }
    setTimeout(poll, delay).unref();
  }
  void poll();
}

module.exports = { pendingNotification, startOrderNotifications, deliverNext };
