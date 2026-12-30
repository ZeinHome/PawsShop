const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { connect, privateChat, saveChatId } = require("../scripts/connectTelegram");
const { getOrderChat, telegramRequest } = require("../src/lib/telegram/api");
const { orderMessage } = require("../src/lib/telegram/orderMessage");
const { deliverNext } = require("../src/lib/telegram/orderNotifications");
const app = require("../src/app");
const Order = require("../src/models/Order");
const { listen, close, requestJson } = require("./helpers/http");
const { stubModels } = require("./helpers/modelStubs");

const env = { TELEGRAM_BOT_TOKEN: "123:fake-test-token", TELEGRAM_CHAT_ID: "9876" };
const config = getOrderChat(env);
const item = {
  productId: "507f1f77bcf86cd799439011",
  title: "Корм",
  quantity: 2,
  price: 100,
  variant: { label: "2 кг", sku: "food-2" },
};
const data = {
  _id: "507f1f77bcf86cd799439012",
  shippingAddress: {
    fullName: "Test Customer",
    phone: "1234567890",
    email: "test@example.invalid",
    city: "Дніпро",
    deliveryMethod: "novaPoshta",
    address: "Відділення 1",
    comment: "Передзвоніть\nпісля 12:00",
  },
  items: [item],
  paymentMethod: "cash",
  total: 200,
};

test("pairing requires the specific start link in a private chat and won't overwrite a chat", (t) => {
  assert.equal(getOrderChat({}), null);
  assert.equal(getOrderChat({ ...env, TELEGRAM_CHAT_ID: "@public" }), null);
  const message = {
    chat: { type: "private", id: 9876 },
    from: { id: 9876 },
    text: "/start nonce",
  };
  assert.equal(privateChat([{ message }], "other"), null);
  assert.equal(
    privateChat([{ message: { ...message, chat: { type: "group", id: 9876 } } }], "nonce"),
    null,
  );
  assert.equal(privateChat([{ message }], "nonce"), "9876");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "paws-telegram-"));
  const file = path.join(dir, ".env");
  t.after(() => {
    fs.unlinkSync(file);
    fs.rmdirSync(dir);
  });
  const original =
    "KEY=untouched\r\nTELEGRAM_BOT_TOKEN=" + config.token + "\r\nTELEGRAM_CHAT_ID=\r\n";
  fs.writeFileSync(file, original);
  saveChatId(file, config.token, config.chatId);
  assert.equal(fs.readFileSync(file, "utf8"), original.replace("CHAT_ID=", "CHAT_ID=9876"));
  assert.throws(() => saveChatId(file, config.token, "9999"));
});

test("connect pairs only the chat that opens the fresh link and sends a test before saving", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "paws-connect-"));
  const file = path.join(dir, ".env");
  t.after(() => {
    fs.unlinkSync(file);
    fs.rmdirSync(dir);
  });
  fs.writeFileSync(file, "TELEGRAM_BOT_TOKEN=" + config.token + "\nTELEGRAM_CHAT_ID=\n");
  let nonce;
  t.mock.method(console, "log", (line) => {
    assert.ok(!line.includes(config.token));
    if (line.startsWith("https://t.me/")) nonce = new URL(line).searchParams.get("start");
  });
  const telegram = t.mock.method(global, "fetch", async (url, options) => {
    const data = JSON.parse(options.body);
    const ok = (result) => Response.json({ ok: true, result });
    switch (url.split("/").at(-1)) {
      case "getMe":
        return ok({ username: "example_shop_bot" });
      case "getWebhookInfo":
        return ok({ url: "" });
      case "getUpdates":
        assert.ok(nonce);
        if (!data.offset) return ok([{ update_id: 9, message: { text: "/start" } }]);
        assert.equal(data.offset, 10);
        return ok([
          {
            update_id: 10,
            message: {
              chat: { type: "private", id: 1234 },
              from: { id: 1234 },
              text: "/start " + nonce,
            },
          },
        ]);
      case "sendMessage":
        assert.equal(data.chat_id, "1234");
        assert.equal(data.parse_mode, undefined);
        assert.ok(!fs.readFileSync(file, "utf8").includes("CHAT_ID=1234"));
        return ok({ message_id: 1 });
      default:
        throw Error("Unexpected method");
    }
  });
  await connect(file);
  assert.equal(telegram.mock.callCount(), 5);
  assert.match(fs.readFileSync(file, "utf8"), /TELEGRAM_CHAT_ID=1234/);
});

test("order message is bounded, shows prices and only shares contact fields on opt-in", () => {
  const text = orderMessage(data);
  assert.match(text, /#99439012/);
  assert.match(text, /2 кг/);
  assert.doesNotMatch(text, /food-2/);
  assert.match(text, /2 × 100.*200/);
  assert.match(text, /Нова пошта/);
  assert.doesNotMatch(text, /Customer|1234567890|Відділення|Дніпро|Передзвоніть/);
  const detailed = orderMessage(data, { includeContacts: true });
  assert.match(detailed, /Test Customer/);
  assert.match(detailed, /Передзвоніть після 12:00/);
  assert.doesNotMatch(detailed, /@example|Відділення|Дніпро/);
  const large = orderMessage({ ...data, items: Array(200).fill(item) });
  assert.ok(large.length <= 4096);
  assert.match(large, /Ще позицій/);
  assert.match(large, /Готівкою при отриманні/);
  assert.equal(large.match(/<blockquote>/g).length, large.match(/<\/blockquote>/g).length);
});

test("destination is independent of contacts and keeps the selected branch or store", () => {
  const addressOnly = getOrderChat({ ...env, TELEGRAM_INCLUDE_ADDRESS: "true" });
  assert.equal(addressOnly.includeContacts, false);
  assert.equal(addressOnly.includeAddress, true);
  assert.equal(
    getOrderChat({ ...env, TELEGRAM_INCLUDE_CONTACTS: "true" }).includeAddress,
    true,
  );
  for (const [deliveryMethod, address, postalCode, expected] of [
    [
      "novaPoshta",
      "Нова Пошта: Відділення №24: вул. Тестова, 5",
      "",
      "Нова пошта\n📍 Дніпро\nВідділення №24: вул. Тестова, 5",
    ],
    [
      "ukrPoshta",
      "Укрпошта: Відділення №3",
      "49003",
      "Укрпошта\n📍 Дніпро, 49003\nВідділення №3",
    ],
    [
      "pickup",
      "Самовивіз: Дніпро, провулок Парусний, 10, Дніпро, 49000",
      "",
      "Самовивіз\n📍 Дніпро\nпровулок Парусний, 10, 49000",
    ],
  ]) {
    const shippingAddress = { ...data.shippingAddress, deliveryMethod, address, postalCode };
    const text = orderMessage(
      { ...data, shippingAddress, items: Array(200).fill(item) },
      addressOnly,
    );
    assert.ok(text.includes(expected));
    assert.doesNotMatch(text, /Customer|1234567890|@example|Передзвоніть/);
    assert.ok(text.length <= 4096);
  }
});

test("groups variants by product ID and keeps each pack and line price visible", () => {
  const pack = (label, price) => ({
    ...item,
    quantity: 1,
    price,
    variant: { label, sku: "korm-bosh-sensytyv-long-slug" },
  });
  const items = [pack("3 кг", 910), pack("15 кг", 3440)];
  const text = orderMessage({ ...data, items, total: 4350, paymentMethod: "card" });
  assert.match(text, /<code>#99439012<\/code>/);
  assert.match(text, /<b>4\s350\s₴<\/b>.*2\sшт/);
  assert.equal(text.match(/<b>Корм<\/b>/g).length, 1);
  assert.match(text, /3 кг.*1\sшт.*<b>910\s₴<\/b>/);
  assert.match(text, /15 кг.*1\sшт.*<b>3\s440\s₴<\/b>/);
  assert.doesNotMatch(text, /korm-bosh|Оплачено/);
  const other = { ...item, productId: "other" };
  const separate = orderMessage({ ...data, items: [items[0], other, items[1]] });
  assert.equal(separate.match(/<blockquote>/g).length, 2);
});

test("escapes Telegram markup in products, recipient and comment", () => {
  const text = orderMessage(
    {
      ...data,
      items: [{ ...item, title: "N&D <Cat>", variant: { label: "2 кг </blockquote>" } }],
      shippingAddress: {
        ...data.shippingAddress,
        fullName: "<b>Test</b>",
        address: "Нова Пошта: Відділення №5",
        comment: "<a href='test'>Link</a> & more",
      },
    },
    { includeContacts: true, includeAddress: true },
  );
  assert.match(text, /N&amp;D &lt;Cat&gt;/);
  assert.match(text, /&lt;b&gt;Test&lt;\/b&gt;/);
  assert.match(text, /&lt;a href='test'&gt;Link&lt;\/a&gt; &amp; more/);
  assert.equal(text.match(/<\/blockquote>/g).length, 1);
  assert.equal(text.match(/нова пошта/gi).length, 1);
});

test("duplicate checkouts queue one notification with the destination and server prices", async (t) => {
  Object.assign(process.env, env, {
    TELEGRAM_INCLUDE_CONTACTS: "false",
    TELEGRAM_INCLUDE_ADDRESS: "true",
  });
  const configured = getOrderChat();
  const { products, orders } = stubModels(t, { raceIdempotencyLookups: true });
  products.set(item.productId, {
    _id: item.productId,
    title: { uk: "Серверний товар" },
    category: "cats",
    variants: [{ ...item.variant, availability: "in_stock", price: { current: 100 } }],
  });
  const { server, baseUrl } = await listen(app);
  t.after(() => close(server));
  const options = {
    method: "POST",
    headers: { "Idempotency-Key": "a".repeat(64), "Guest-Order-Token": "b".repeat(64) },
    body: { ...data, total: 1 },
  };
  const create = () => requestJson(baseUrl, "/api/orders", options);
  const responses = await Promise.all([create(), create()]);
  assert.deepEqual(responses.map((r) => r.response.status).sort(), [200, 201]);
  assert.equal(orders.size, 1);
  for (const response of responses) {
    assert.equal(response.body.order.telegramDelivery, undefined);
    assert.equal(response.body.order.total, 200);
  }
  const [saved] = orders.values();
  assert.equal(saved.telegramDelivery.chatId, config.chatId);
  assert.equal(saved.telegramDelivery.includeAddress, true);
  assert.equal(saved.telegramDelivery.attempts, 0);
  assert.ok(saved.telegramDelivery.nextAttemptAt instanceof Date);
  let queued = true;
  t.mock.method(Order.collection, "findOneAndUpdate", async (query, update) => {
    assert.equal(query["telegramDelivery.chatId"], config.chatId);
    if (!queued) return null;
    saved.telegramDelivery.attempts += update.$inc["telegramDelivery.attempts"];
    return saved.toObject({ transform: false });
  });
  t.mock.method(Order.collection, "updateOne", async (query, update) => {
    assert.equal(query["telegramDelivery.attempts"], 1);
    assert.equal(update.$unset.telegramDelivery, 1);
    queued = false;
    return { matchedCount: 1 };
  });
  const send = t.mock.method(global, "fetch", async () =>
    Response.json({ ok: true, result: {} }),
  );
  await deliverNext(configured);
  await deliverNext(configured);
  assert.equal(send.mock.callCount(), 1);
  const [url, request] = send.mock.calls[0].arguments;
  assert.ok(url.endsWith("/sendMessage"));
  const message = JSON.parse(request.body);
  assert.equal(message.chat_id, config.chatId);
  assert.equal(message.parse_mode, "HTML");
  assert.match(message.text, /Серверний товар/);
  assert.match(message.text, /📍 Дніпро\nВідділення 1/);
  assert.doesNotMatch(message.text, /Customer|1234567890|Передзвоніть/);
  assert.ok(message.protect_content);
});

test("delivery retries cannot reveal addresses hidden at checkout or since disabled", async (t) => {
  let queued = { attempts: 2, includeContacts: false };
  t.mock.method(Order, "findOneAndUpdate", async () => ({ ...data, telegramDelivery: queued }));
  t.mock.method(Order, "updateOne", async () => ({}));
  const send = t.mock.method(global, "fetch", async () =>
    Response.json({ ok: true, result: {} }),
  );
  await deliverNext({ ...config, includeAddress: true });
  queued = { attempts: 2, includeAddress: true };
  await deliverNext({ ...config, includeAddress: false });
  assert.equal(send.mock.callCount(), 2);
  for (const call of send.mock.calls) {
    assert.doesNotMatch(JSON.parse(call.arguments[1].body).text, /Дніпро|Відділення/);
  }
});

test("worker respects Telegram retry_after, limits retries and stops on permanent errors", async (t) => {
  t.mock.method(console, "warn", () => {});
  let attempts = 1;
  t.mock.method(Order, "findOneAndUpdate", async () => ({
    ...data,
    telegramDelivery: { attempts },
  }));
  const save = t.mock.method(Order, "updateOne", async () => ({}));
  let status = 429;
  t.mock.method(global, "fetch", async () =>
    Response.json(
      {
        ok: false,
        error_code: status,
        parameters: { retry_after: 42 },
      },
      { status },
    ),
  );
  const start = Date.now();
  assert.equal(await deliverNext(config), 42000);
  const next = () => save.mock.calls.at(-1).arguments[1].$set["telegramDelivery.nextAttemptAt"];
  assert.ok(next().getTime() >= start + 42000);
  status = 403;
  await deliverNext(config);
  assert.equal(next(), null);
  attempts = 5;
  status = 503;
  await deliverNext(config);
  assert.equal(next(), null);
});

test("transport errors never expose the token", async (t) => {
  t.mock.method(global, "fetch", async (url) => {
    throw new Error(url);
  });
  await assert.rejects(telegramRequest(config.token, "getMe"), {
    message: "Telegram connection failed",
  });
});
