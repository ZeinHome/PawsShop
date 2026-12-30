const { randomBytes } = require("node:crypto");
const {
  after,
  before,
  test,
} = require("node:test");
const assert = require("node:assert/strict");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = randomBytes(32).toString("hex");
process.env.JWT_REFRESH_SECRET = randomBytes(32).toString("hex");

const app = require("../src/app");
const User = require("../src/models/User");
const Order = require("../src/models/Order");
const Cart = require("../src/models/Cart");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { close, getCookie, listen, requestJson } = require("./helpers/http");
const { stubModels } = require("./helpers/modelStubs");

const customer = {
  email: "contract-customer@example.invalid",
  password: "contract-test-password",
  firstName: "Contract",
  lastName: "Customer",
};
const ORDER_PRODUCT_ID = "507f1f77bcf86cd799439011";
const ORDER_IDEMPOTENCY_KEY = "a".repeat(64);
const GUEST_ORDER_TOKEN = "b".repeat(64);

function makeOrderHeaders(key = ORDER_IDEMPOTENCY_KEY, guestToken = GUEST_ORDER_TOKEN) {
  return {
    "Idempotency-Key": key,
    "Guest-Order-Token": guestToken,
  };
}

function addOrderProduct(products, availability = "in_stock") {
  products.set(ORDER_PRODUCT_ID, {
    _id: ORDER_PRODUCT_ID,
    slug: "server-product-slug",
    title: { ru: "Тестовый товар", uk: "Тестовий товар" },
    category: "food",
    images: ["/server-product.jpg"],
    variants: [{
      label: "Small",
      sku: "test-sku",
      price: { current: 12.5 },
      availability,
    }],
  });
}

function makeOrderBody(productId = ORDER_PRODUCT_ID) {
  return {
    items: [{
      productId,
      title: "Тестовый товар",
      price: 12.5,
      quantity: 1,
      variant: { label: "Small", sku: "test-sku" },
    }],
    shippingAddress: {
      fullName: "Test Guest",
      phone: "0000000000",
      email: "guest@example.invalid",
      deliveryMethod: "pickup",
      city: "Дніпро",
      address: "Test Pickup Address",
    },
    paymentMethod: "cash",
    total: 12.5,
  };
}

function makeCartBody() {
  return {
    productId: ORDER_PRODUCT_ID,
    variantId: "client-controlled-variant-id",
    name: "Тестовый товар",
    slug: "test-product",
    price: 1,
    salePrice: null,
    image: "/test-product.jpg",
    quantity: 3,
    stock: 0,
    availability: "out_of_stock",
    category: "food",
    variant: { label: "Client label", sku: "test-sku" },
  };
}

function makeStoredCartItem(quantity = 1) {
  return {
    productId: ORDER_PRODUCT_ID,
    variantId: `${ORDER_PRODUCT_ID}-test-sku`,
    name: "Тестовый товар",
    slug: "test-product",
    price: 12.5,
    salePrice: null,
    image: "/test-product.jpg",
    quantity,
    variant: { label: "Small", sku: "test-sku" },
  };
}

function storeCustomerCart(carts, userId, revision = 7) {
  const cart = new Cart({
    userId,
    items: [makeStoredCartItem()],
    syncRevision: revision,
  });
  carts.set(String(userId), cart);
  return cart;
}

let server;
let baseUrl;

before(async () => {
  assert.equal(mongoose.connection.readyState, 0);
  ({ server, baseUrl } = await listen(app));
});

after(async () => {
  await close(server);
});

async function registerCustomer(email = customer.email) {
  const { response } = await requestJson(baseUrl, "/api/auth/register", {
    method: "POST",
    body: { ...customer, email },
  });

  assert.equal(response.status, 201);

  return {
    accessCookie: getCookie(response, "accessToken"),
    refreshCookie: getCookie(response, "refreshToken"),
  };
}

function makeSyncKey(number = 1) {
  return `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;
}

test("order idempotency index is unique and excludes legacy documents without string keys", () => {
  const index = Order.schema.indexes().find(([keys]) => (
    keys.idempotencyOwner === 1 && keys.idempotencyKey === 1
  ));

  assert.ok(index);
  assert.equal(index[1].unique, true);
  assert.deepEqual(index[1].partialFilterExpression, {
    idempotencyKey: { $type: "string" },
  });
});

test("customer registration hashes the password and issues HttpOnly cookies", async (t) => {
  const { users } = stubModels(t);
  const { response, body } = await requestJson(baseUrl, "/api/auth/register", {
    method: "POST",
    body: customer,
  });

  assert.equal(response.status, 201);
  assert.equal(body.user.email, customer.email);
  assert.equal(users.size, 1);
  assert.notEqual([...users.values()][0].password, customer.password);

  const cookies = response.headers.getSetCookie();
  assert.ok(cookies.some((cookie) => cookie.startsWith("accessToken=") && /;\s*HttpOnly/i.test(cookie)));
  assert.ok(cookies.some((cookie) => cookie.startsWith("refreshToken=") && /;\s*HttpOnly/i.test(cookie)));
});

test("customer login accepts valid credentials and issues access and refresh cookies", async (t) => {
  const { users } = stubModels(t);
  await registerCustomer();
  const defaults = {
    phone: "+380671234567",
    defaultDeliveryMethod: "novaPoshta",
    defaultCity: "Дніпро",
    defaultAddress: "№24",
  };
  Object.assign([...users.values()][0], defaults);

  const { response, body } = await requestJson(baseUrl, "/api/auth/login", {
    method: "POST",
    body: {
      email: customer.email,
      password: customer.password,
    },
  });

  assert.equal(response.status, 200);
  assert.equal(body.user.email, customer.email);
  for (const [field, value] of Object.entries(defaults)) {
    assert.equal(body.user[field], value);
  }
  assert.equal(Object.hasOwn(body.user, "password"), false);
  assert.equal(Object.hasOwn(body.user, "passwordReset"), false);
  assert.ok(getCookie(response, "accessToken"));
  assert.ok(getCookie(response, "refreshToken"));
});

test("customer can retrieve only the authenticated profile", async (t) => {
  stubModels(t);
  const { accessCookie } = await registerCustomer();

  const { response, body } = await requestJson(baseUrl, "/api/auth/me", {
    headers: { Cookie: accessCookie },
  });

  assert.equal(response.status, 200);
  assert.equal(body.user.email, customer.email);
  assert.equal(Object.hasOwn(body.user, "password"), false);
});

test("customer refresh cookie issues a usable access token", async (t) => {
  stubModels(t);
  const { refreshCookie } = await registerCustomer();

  const { response } = await requestJson(baseUrl, "/api/auth/refresh", {
    method: "POST",
    headers: { Cookie: refreshCookie },
  });

  const accessCookie = getCookie(response, "accessToken");
  assert.equal(response.status, 200);
  assert.ok(accessCookie);

  const profile = await requestJson(baseUrl, "/api/auth/me", {
    headers: { Cookie: accessCookie },
  });

  assert.equal(profile.response.status, 200);
  assert.equal(profile.body.user.email, customer.email);
});

test("customer refresh tokens rotate atomically and logout consumes the replacement", async (t) => {
  stubModels(t);
  const { refreshCookie } = await registerCustomer();
  const post = (path, cookie) => requestJson(baseUrl, "/api/auth/" + path, {
    method: "POST", headers: { Cookie: cookie },
  });
  const attempts = await Promise.all([post("refresh", refreshCookie), post("refresh", refreshCookie)]);
  assert.deepEqual(attempts.map(({ response }) => response.status).sort(), [200, 401]);
  const replacement = getCookie(attempts.find(({ response }) => response.ok).response, "refreshToken");
  assert.notEqual(replacement, refreshCookie);
  assert.equal((await post("logout", replacement)).response.status, 200);
  assert.equal((await post("refresh", replacement)).response.status, 401);
});

// Logout without a cookie does not read the body or query MongoDB. A 200 means the request
// reached the controller, while malformed JSON must fail before it.
for (const [description, body, status] of [
  ["no body", undefined, 200],
  ["an empty object", {}, 200],
  ["a nested null", { optional: null }, 200],
  ["a top-level null", null, 400],
]) {
  test(`JSON middleware returns ${status} for ${description}`, async () => {
    const { response } = await requestJson(baseUrl, "/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });

    assert.equal(response.status, status);
    assert.equal(response.headers.has("set-cookie"), status === 200);
  });
}

test("customer logout clears both authentication cookies", async (t) => {
  stubModels(t);
  const { accessCookie, refreshCookie } = await registerCustomer();

  const { response } = await requestJson(baseUrl, "/api/auth/logout", {
    method: "POST",
    headers: { Cookie: `${accessCookie}; ${refreshCookie}` },
  });

  assert.equal(response.status, 200);
  const cookies = response.headers.getSetCookie();
  assert.ok(cookies.some((cookie) => cookie.startsWith("accessToken=") && /Expires=/i.test(cookie)));
  assert.ok(cookies.some((cookie) => cookie.startsWith("refreshToken=") && /Expires=/i.test(cookie)));
});

test("customer order list and detail are restricted to that customer's orders", async (t) => {
  const { users, orders } = stubModels(t);
  const { accessCookie } = await registerCustomer();
  const userId = String([...users.values()][0]._id);
  const ownOrder = {
    _id: "own-order",
    userId,
    isGuest: false,
    total: 15,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    items: [],
  };
  const anotherUsersOrder = {
    ...ownOrder,
    _id: "another-users-order",
    userId: "another-synthetic-user",
  };
  orders.set(ownOrder._id, ownOrder);
  orders.set(anotherUsersOrder._id, anotherUsersOrder);
  t.mock.method(console, "log", () => {});

  const list = await requestJson(baseUrl, "/api/orders", {
    headers: { Cookie: accessCookie },
  });

  assert.equal(list.response.status, 200);
  assert.deepEqual(list.body.orders.map((order) => order._id), [ownOrder._id]);

  const ownOrderResponse = await requestJson(baseUrl, `/api/orders/${ownOrder._id}`, {
    headers: { Cookie: accessCookie },
  });
  const foreignOrderResponse = await requestJson(baseUrl, `/api/orders/${anotherUsersOrder._id}`, {
    headers: { Cookie: accessCookie },
  });

  assert.equal(ownOrderResponse.response.status, 200);
  assert.equal(foreignOrderResponse.response.status, 404);
});

test("guest can place an order without a customer cookie", async (t) => {
  const { orders, products, calls } = stubModels(t);
  addOrderProduct(products);
  t.mock.method(console, "log", () => {});
  const orderBody = makeOrderBody();
  orderBody.userId = "507f1f77bcf86cd799439099";

  const { response, body } = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders(),
    body: orderBody,
  });

  assert.equal(response.status, 201);
  assert.equal(body.order.isGuest, true);
  assert.equal(body.order.userId, undefined);
  assert.equal(body.order.total, 12.5);
  assert.equal(body.order.items[0].price, 12.5);
  assert.equal(body.order.items[0].variant.sku, "test-sku");
  assert.equal(body.order.shippingAddress.deliveryMethod, "pickup");
  assert.equal(orders.size, 1);
  assert.equal(calls.orderSaves, 1);
});

test("authenticated customer can place an order", async (t) => {
  const { carts, orders, products, users } = stubModels(t);
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();
  const customerUser = [...users.values()][0];
  const cart = storeCustomerCart(carts, customerUser._id);

  const { response, body } = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: { Cookie: accessCookie, ...makeOrderHeaders() },
    body: makeOrderBody(),
  });

  assert.equal(response.status, 201);
  assert.equal(body.order.isGuest, false);
  assert.ok(body.order.userId);
  assert.equal(body.cartCleanup.status, "cleared");
  assert.deepEqual(body.cartCleanup.cart, []);
  assert.equal(cart.items.length, 0);
  assert.equal(cart.syncRevision, 8);
  assert.equal(orders.size, 1);
});

async function assertInvalidAccessTokenCannotCreateOrder(t, token) {
  const { carts, orders, products, users, calls } = stubModels(t);
  addOrderProduct(products);
  await registerCustomer();
  const customerUser = [...users.values()][0];
  const cart = storeCustomerCart(carts, customerUser._id);
  const originalItems = cart.items.map((item) => item.toObject());

  const { response } = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: {
      Cookie: `accessToken=${token(customerUser)}`,
      ...makeOrderHeaders(),
    },
    body: makeOrderBody(),
  });

  assert.equal(response.status, 401);
  assert.equal(orders.size, 0);
  assert.equal(calls.orderSaves, 0);
  assert.equal(calls.cartClears, 0);
  assert.equal(cart.syncRevision, 7);
  assert.deepEqual(cart.items.map((item) => item.toObject()), originalItems);
}

test("expired access token returns 401 without clearing the account cart", async (t) => {
  await assertInvalidAccessTokenCannotCreateOrder(t, (user) => jwt.sign(
    {
      userId: String(user._id),
      email: user.email,
      exp: Math.floor(Date.now() / 1000) - 60,
    },
    process.env.JWT_SECRET,
  ));
});

test("invalid access token returns 401 without creating a guest order", async (t) => {
  await assertInvalidAccessTokenCannotCreateOrder(t, () => "invalid.access.token");
});

test("empty access cookie returns 401 instead of falling back to guest", async (t) => {
  await assertInvalidAccessTokenCannotCreateOrder(t, () => "");
});

test("signed access token without a user ID returns 401", async (t) => {
  await assertInvalidAccessTokenCannotCreateOrder(t, () => jwt.sign(
    { email: "customer@example.invalid" },
    process.env.JWT_SECRET,
  ));
});

test("cart changes after the order snapshot are preserved by revision CAS", async (t) => {
  const { carts, orders, products, users } = stubModels(t, {
    beforeOrderCartClear(cart) {
      cart.items.push({
        ...makeStoredCartItem(),
        variantId: `${ORDER_PRODUCT_ID}-new-sku`,
        variant: { label: "Large", sku: "new-sku" },
      });
      cart.syncRevision += 1;
    },
  });
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();
  const customerUser = [...users.values()][0];
  const cart = storeCustomerCart(carts, customerUser._id);

  const { response, body } = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: { Cookie: accessCookie, ...makeOrderHeaders() },
    body: makeOrderBody(),
  });

  assert.equal(response.status, 201);
  assert.equal(body.cartCleanup.status, "conflict");
  assert.equal(cart.items.length, 2);
  assert.equal(cart.syncRevision, 8);
  assert.equal(orders.size, 1);
});

test("cleanup failure after saving an order is retried without creating another order", async (t) => {
  const { carts, orders, products, users, calls } = stubModels(t, {
    failOrderCartClears: 1,
  });
  t.mock.method(console, "error", () => {});
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();
  const customerUser = [...users.values()][0];
  const cart = storeCustomerCart(carts, customerUser._id);
  const options = {
    method: "POST",
    headers: { Cookie: accessCookie, ...makeOrderHeaders() },
    body: makeOrderBody(),
  };

  const first = await requestJson(baseUrl, "/api/orders", options);
  const retry = await requestJson(baseUrl, "/api/orders", options);

  assert.equal(first.response.status, 201);
  assert.equal(first.body.cartCleanup.status, "failed");
  assert.equal(retry.response.status, 200);
  assert.equal(retry.body.orderId, first.body.orderId);
  assert.equal(retry.body.cartCleanup.status, "cleared");
  assert.equal(orders.size, 1);
  assert.equal(calls.orderSaves, 1);
  assert.equal(cart.items.length, 0);
  assert.equal(cart.syncRevision, 8);
});

test("replaying an order does not clear items added after the initial checkout", async (t) => {
  const { carts, orders, products, users } = stubModels(t);
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();
  const customerUser = [...users.values()][0];
  const cart = storeCustomerCart(carts, customerUser._id);
  const options = {
    method: "POST",
    headers: { Cookie: accessCookie, ...makeOrderHeaders() },
    body: makeOrderBody(),
  };
  const first = await requestJson(baseUrl, "/api/orders", options);
  cart.items = [{
    ...makeStoredCartItem(),
    variantId: `${ORDER_PRODUCT_ID}-new-sku`,
    variant: { label: "Large", sku: "new-sku" },
  }];
  cart.syncRevision += 1;
  const replay = await requestJson(baseUrl, "/api/orders", options);

  assert.equal(first.response.status, 201);
  assert.equal(first.body.cartCleanup.status, "cleared");
  assert.equal(replay.response.status, 200);
  assert.equal(replay.body.orderId, first.body.orderId);
  assert.equal(replay.body.cartCleanup.status, "conflict");
  assert.equal(orders.size, 1);
  assert.equal(cart.items.length, 1);
  assert.equal(cart.items[0].variant.sku, "new-sku");
  assert.equal(cart.syncRevision, 9);
});

test("repeating a guest checkout returns the saved order without revalidating changed catalog data", async (t) => {
  const { orders, products, calls } = stubModels(t);
  addOrderProduct(products);
  const headers = makeOrderHeaders();
  const body = makeOrderBody();
  const first = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers,
    body,
  });

  products.get(ORDER_PRODUCT_ID).variants[0].availability = "out_of_stock";
  body.items[0].price = 999;
  body.total = 999;
  const repeated = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers,
    body,
  });

  assert.equal(first.response.status, 201);
  assert.equal(repeated.response.status, 200);
  assert.equal(repeated.body.orderId, first.body.orderId);
  assert.equal(orders.size, 1);
  assert.equal(calls.orderSaves, 1);
  assert.equal(calls.productFinds, 1);
});

test("reusing a guest idempotency key with a different order returns 409", async (t) => {
  const { orders, products, calls } = stubModels(t);
  addOrderProduct(products);
  const headers = makeOrderHeaders();
  const first = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers,
    body: makeOrderBody(),
  });
  const changedBody = makeOrderBody();
  changedBody.items[0].quantity = 2;
  const repeated = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers,
    body: changedBody,
  });

  assert.equal(first.response.status, 201);
  assert.equal(repeated.response.status, 409);
  assert.equal(orders.size, 1);
  assert.equal(calls.orderSaves, 1);
});

test("parallel guest requests with the same idempotency key create one order", async (t) => {
  const { orders, products, calls } = stubModels(t, {
    raceIdempotencyLookups: true,
  });
  addOrderProduct(products);
  const options = {
    method: "POST",
    headers: makeOrderHeaders(),
    body: makeOrderBody(),
  };
  const [first, second] = await Promise.all([
    requestJson(baseUrl, "/api/orders", options),
    requestJson(baseUrl, "/api/orders", options),
  ]);

  assert.deepEqual(
    [first.response.status, second.response.status].sort(),
    [200, 201],
  );
  assert.equal(first.body.orderId, second.body.orderId);
  assert.equal(orders.size, 1);
  assert.equal(calls.orderSaves, 2);
});

test("different idempotency keys create separate guest orders", async (t) => {
  const { orders, products } = stubModels(t);
  addOrderProduct(products);
  const body = makeOrderBody();
  const first = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders("c".repeat(64)),
    body,
  });
  const second = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders("d".repeat(64)),
    body,
  });

  assert.equal(first.response.status, 201);
  assert.equal(second.response.status, 201);
  assert.notEqual(first.body.orderId, second.body.orderId);
  assert.equal(orders.size, 2);
});

test("guest idempotency keys are isolated by guest capability token", async (t) => {
  const { orders, products } = stubModels(t);
  addOrderProduct(products);
  const body = makeOrderBody();
  const first = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders(ORDER_IDEMPOTENCY_KEY, GUEST_ORDER_TOKEN),
    body,
  });
  const second = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders(ORDER_IDEMPOTENCY_KEY, "e".repeat(64)),
    body,
  });

  assert.equal(first.response.status, 201);
  assert.equal(second.response.status, 201);
  assert.notEqual(first.body.orderId, second.body.orderId);
  assert.equal(orders.size, 2);
  assert.equal(
    [...orders.values()].some((order) => order.idempotencyOwner.includes(GUEST_ORDER_TOKEN)),
    false,
  );
});

test("authenticated customers cannot replay another customer's idempotency key", async (t) => {
  const { orders, products } = stubModels(t);
  addOrderProduct(products);
  const firstCustomer = await registerCustomer("first-contract-customer@example.invalid");
  const secondCustomer = await registerCustomer("second-contract-customer@example.invalid");
  const body = makeOrderBody();
  const first = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: { Cookie: firstCustomer.accessCookie, ...makeOrderHeaders() },
    body,
  });
  const second = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: { Cookie: secondCustomer.accessCookie, ...makeOrderHeaders() },
    body,
  });

  assert.equal(first.response.status, 201);
  assert.equal(second.response.status, 201);
  assert.notEqual(first.body.orderId, second.body.orderId);
  assert.notEqual(
    String(first.body.order.userId),
    String(second.body.order.userId),
  );
  assert.equal(orders.size, 2);
});

test("invalid order data is rejected before product lookup or save", async (t) => {
  const { orders, calls } = stubModels(t);
  const body = makeOrderBody();
  body.shippingAddress.city = "";

  const { response } = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders(),
    body,
  });

  assert.equal(response.status, 400);
  assert.equal(calls.productFinds, 0);
  assert.equal(calls.orderSaves, 0);
  assert.equal(orders.size, 0);
});

test("order creation rejects a product missing from the database without saving", async (t) => {
  const { orders, calls } = stubModels(t);

  const { response } = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders(),
    body: makeOrderBody(),
  });

  assert.equal(response.status, 404);
  assert.equal(calls.orderSaves, 0);
  assert.equal(orders.size, 0);
});

test("changed catalog price requires confirmation and retries with the same H1 payload", async (t) => {
  const { carts, orders, products, users, calls } = stubModels(t);
  addOrderProduct(products);
  const body = makeOrderBody();
  body.items[0].quantity = 2;
  body.total = 0.01;
  const { accessCookie } = await registerCustomer();
  const user = [...users.values()][0];
  const cart = storeCustomerCart(carts, user._id);
  cart.items[0].quantity = 2;
  const variant = products.get(ORDER_PRODUCT_ID).variants[0];
  variant.price.current = 15;
  variant.price.old = 20;
  const headers = { Cookie: accessCookie, ...makeOrderHeaders() };

  const changedPrice = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers,
    body,
  });

  assert.equal(changedPrice.response.status, 409);
  assert.equal(changedPrice.body.code, "PRICE_CHANGED");
  assert.equal(changedPrice.body.priceQuotes[0].currentPrice, 15);
  assert.equal(changedPrice.body.priceQuotes[0].oldPrice, 20);
  assert.equal(changedPrice.body.total, 30);
  assert.equal(orders.size, 0);
  assert.equal(calls.cartClears, 0);
  assert.equal(cart.syncRevision, 7);
  assert.equal(cart.items.length, 1);

  body.items[0].price = 15;
  const confirmed = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers,
    body,
  });

  assert.equal(confirmed.response.status, 201);
  assert.equal(confirmed.body.order.items[0].price, 15);
  assert.equal(confirmed.body.order.total, 30);
  assert.equal(confirmed.body.cartCleanup.status, "cleared");
  assert.equal(cart.syncRevision, 8);
  assert.equal(orders.size, 1);
});

test("order total ignores client total when its current unit price is confirmed", async (t) => {
  const { orders, products } = stubModels(t);
  addOrderProduct(products);
  const body = makeOrderBody();
  body.items[0].title = "Forged product title";
  body.items[0].quantity = 2;
  body.total = 0.02;

  const { response, body: result } = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders(),
    body,
  });

  assert.equal(response.status, 201);
  assert.equal(result.order.items[0].title, "Тестовий товар");
  assert.equal(result.order.items[0].price, 12.5);
  assert.equal(result.order.total, 25);
  assert.equal(orders.size, 1);
});

test("cart reads expose current catalog prices without changing the saved cart revision", async (t) => {
  const { carts, products, users } = stubModels(t);
  addOrderProduct(products);
  const variant = products.get(ORDER_PRODUCT_ID).variants[0];
  variant.price.current = 15;
  variant.price.old = 20;
  const { accessCookie } = await registerCustomer();
  const user = [...users.values()][0];
  const cart = storeCustomerCart(carts, user._id);

  const { response, body } = await requestJson(baseUrl, "/api/cart", {
    headers: { Cookie: accessCookie },
  });

  assert.equal(response.status, 200);
  assert.equal(body.cart[0].price, 15);
  assert.equal(body.cart[0].salePrice, 20);
  assert.equal(cart.items[0].price, 12.5);
  assert.equal(cart.syncRevision, 7);
});

test("available variant can be added to cart without trusting client stock or availability", async (t) => {
  const { carts, products, calls } = stubModels(t);
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();

  const { response, body } = await requestJson(baseUrl, "/api/cart", {
    method: "POST",
    headers: { Cookie: accessCookie },
    body: makeCartBody(),
  });

  assert.equal(response.status, 200);
  assert.equal(body.cart[0].quantity, 3);
  assert.equal(body.cart[0].price, 12.5);
  assert.equal(body.cart[0].salePrice, null);
  assert.equal(body.cart[0].variant.sku, "test-sku");
  assert.equal(Object.hasOwn(body.cart[0], "stock"), false);
  assert.equal(Object.hasOwn(body.cart[0], "availability"), false);
  assert.equal(calls.cartSaves, 1);

  const secondRequest = makeCartBody();
  secondRequest.quantity = 1500;
  const secondAdd = await requestJson(baseUrl, "/api/cart", {
    method: "POST",
    headers: { Cookie: accessCookie },
    body: secondRequest,
  });

  assert.equal(secondAdd.response.status, 200);
  assert.equal(secondAdd.body.cart[0].quantity, 1503);
  assert.equal(calls.cartSaves, 2);
});

test("add-to-cart ignores client-controlled catalog fields", async (t) => {
  const { carts, products, users } = stubModels(t);
  addOrderProduct(products);
  const variant = products.get(ORDER_PRODUCT_ID).variants[0];
  variant.price.old = 15;
  const { accessCookie } = await registerCustomer();
  const user = [...users.values()][0];
  const body = makeCartBody();

  const { response, body: result } = await requestJson(baseUrl, "/api/cart", {
    method: "POST",
    headers: { Cookie: accessCookie },
    body,
  });

  assert.equal(response.status, 200);
  assert.equal(result.cart[0].name, "Тестовий товар");
  assert.equal(result.cart[0].slug, "server-product-slug");
  assert.equal(result.cart[0].image, "/server-product.jpg");
  assert.equal(result.cart[0].category, "food");
  assert.equal(result.cart[0].price, 12.5);
  assert.equal(result.cart[0].salePrice, 15);
  assert.deepEqual(result.cart[0].variant, {
    label: "Small",
    sku: "test-sku",
  });
  const savedItem = carts.get(String(user._id)).items[0];
  assert.equal(savedItem.name, "Тестовий товар");
  assert.equal(savedItem.slug, "server-product-slug");
  assert.equal(savedItem.image, "/server-product.jpg");
  assert.equal(savedItem.category, "food");
  assert.equal(savedItem.price, 12.5);
  assert.equal(savedItem.salePrice, 15);
  assert.deepEqual(
    { label: savedItem.variant.label, sku: savedItem.variant.sku },
    { label: "Small", sku: "test-sku" },
  );
});

test("add-to-cart rejects invalid product IDs, SKU values, and quantities", async (t) => {
  const { calls, products } = stubModels(t);
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();
  const baseBody = makeCartBody();
  const requests = [
    { body: { ...baseBody, productId: "not-an-object-id" }, status: 404 },
    { body: { ...baseBody, productId: "507f1f77bcf86cd799439099" }, status: 404 },
    { body: { ...baseBody, variant: {} }, status: 400 },
    { body: { ...baseBody, variant: { sku: "missing-sku" } }, status: 404 },
    { body: { ...baseBody, quantity: 0 }, status: 400 },
  ];

  for (const { body, status } of requests) {
    const result = await requestJson(baseUrl, "/api/cart", {
      method: "POST",
      headers: { Cookie: accessCookie },
      body,
    });
    assert.equal(result.response.status, status);
  }

  assert.equal(calls.cartSaves, 0);
});

test("out-of-stock variant cannot be added despite client claiming availability", async (t) => {
  const { carts, products, calls } = stubModels(t);
  addOrderProduct(products, "out_of_stock");
  const { accessCookie } = await registerCustomer();
  const body = makeCartBody();
  body.availability = "in_stock";
  body.stock = 999;

  const { response } = await requestJson(baseUrl, "/api/cart", {
    method: "POST",
    headers: { Cookie: accessCookie },
    body,
  });

  assert.equal(response.status, 409);
  assert.equal(calls.cartSaves, 0);
  assert.equal(carts.size, 0);
});

test("cart sync validates every guest variant against current database availability", async (t) => {
  const { carts, products, calls } = stubModels(t);
  addOrderProduct(products, "out_of_stock");
  const { accessCookie } = await registerCustomer();
  const item = makeCartBody();
  item.availability = "in_stock";
  item.stock = 999;

  const { response } = await requestJson(baseUrl, "/api/cart/sync", {
    method: "POST",
    headers: {
      Cookie: accessCookie,
      "Idempotency-Key": makeSyncKey(),
    },
    body: { items: [item] },
  });

  assert.equal(response.status, 409);
  assert.equal(calls.cartSaves, 0);
  assert.equal(carts.size, 0);
});

test("first cart sync combines duplicate product and SKU entries", async (t) => {
  const { carts, products, calls } = stubModels(t);
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();
  const item = makeCartBody();
  const duplicate = { ...item, quantity: 4 };

  const { response, body } = await requestJson(baseUrl, "/api/cart/sync", {
    method: "POST",
    headers: {
      Cookie: accessCookie,
      "Idempotency-Key": makeSyncKey(),
    },
    body: { items: [item, duplicate] },
  });

  assert.equal(response.status, 200);
  assert.equal(body.cart.length, 1);
  assert.equal(body.cart[0].quantity, 7);
  assert.equal(body.cart[0].price, 12.5);
  assert.equal(body.cart[0].salePrice, null);
  assert.equal(body.cart[0].variant.sku, "test-sku");
  assert.equal(calls.cartSaves, 1);
  assert.equal(carts.size, 1);
});

test("cart sync ignores client-controlled catalog fields for every guest item", async (t) => {
  const { carts, products } = stubModels(t);
  addOrderProduct(products);
  const variant = products.get(ORDER_PRODUCT_ID).variants[0];
  variant.price.old = 15;
  const { accessCookie } = await registerCustomer();
  const body = makeCartBody();

  const { response, body: result } = await requestJson(baseUrl, "/api/cart/sync", {
    method: "POST",
    headers: {
      Cookie: accessCookie,
      "Idempotency-Key": makeSyncKey(),
    },
    body: { items: [body] },
  });

  assert.equal(response.status, 200);
  assert.equal(result.cart[0].name, "Тестовий товар");
  assert.equal(result.cart[0].slug, "server-product-slug");
  assert.equal(result.cart[0].image, "/server-product.jpg");
  assert.equal(result.cart[0].category, "food");
  assert.equal(result.cart[0].price, 12.5);
  assert.equal(result.cart[0].salePrice, 15);
  assert.deepEqual(result.cart[0].variant, {
    label: "Small",
    sku: "test-sku",
  });
  const savedItem = [...carts.values()][0].items[0];
  assert.equal(savedItem.name, "Тестовий товар");
  assert.equal(savedItem.slug, "server-product-slug");
  assert.equal(savedItem.image, "/server-product.jpg");
  assert.equal(savedItem.category, "food");
  assert.equal(savedItem.price, 12.5);
  assert.equal(savedItem.salePrice, 15);
});

test("cart sync applies the same product, SKU, and quantity validation as add-to-cart", async (t) => {
  const { calls, products } = stubModels(t);
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();
  const baseItem = makeCartBody();
  const cases = [
    { item: { ...baseItem, productId: "not-an-object-id" }, status: 404 },
    { item: { ...baseItem, productId: "507f1f77bcf86cd799439099" }, status: 404 },
    { item: { ...baseItem, variant: {} }, status: 400 },
    { item: { ...baseItem, variant: { sku: "missing-sku" } }, status: 404 },
    { item: { ...baseItem, quantity: 0 }, status: 400 },
  ];

  for (const [index, { item, status }] of cases.entries()) {
    const result = await requestJson(baseUrl, "/api/cart/sync", {
      method: "POST",
      headers: {
        Cookie: accessCookie,
        "Idempotency-Key": makeSyncKey(index + 10),
      },
      body: { items: [item] },
    });
    assert.equal(result.response.status, status);
  }

  assert.equal(calls.cartSaves, 0);
});

test("repeating a completed cart sync with its key does not increase quantities", async (t) => {
  const { carts, products, calls } = stubModels(t);
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();
  const item = makeCartBody();
  const key = makeSyncKey(2);
  const request = () => requestJson(baseUrl, "/api/cart/sync", {
    method: "POST",
    headers: {
      Cookie: accessCookie,
      "Idempotency-Key": key,
    },
    body: { items: [item] },
  });

  await request(); // Simulate the client losing the successful response.
  const retry = await request();

  assert.equal(retry.response.status, 200);
  assert.equal(retry.body.cart.length, 1);
  assert.equal(retry.body.cart[0].quantity, item.quantity);
  assert.equal(calls.cartSaves, 1);
  assert.equal(carts.size, 1);
});

test("a sync key cannot be reused with a different payload", async (t) => {
  const { products } = stubModels(t);
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();
  const key = makeSyncKey(3);

  await requestJson(baseUrl, "/api/cart/sync", {
    method: "POST",
    headers: {
      Cookie: accessCookie,
      "Idempotency-Key": key,
    },
    body: { items: [makeCartBody()] },
  });
  const changedItem = makeCartBody();
  changedItem.quantity += 1;
  const { response } = await requestJson(baseUrl, "/api/cart/sync", {
    method: "POST",
    headers: {
      Cookie: accessCookie,
      "Idempotency-Key": key,
    },
    body: { items: [changedItem] },
  });

  assert.equal(response.status, 409);
});

test("logout and login as another customer do not expose the first customer's cart", async (t) => {
  const { carts, products } = stubModels(t);
  addOrderProduct(products);
  const secondCustomerRegistration = await registerCustomer(
    "second-contract-customer@example.invalid",
  );
  await requestJson(baseUrl, "/api/auth/logout", {
    method: "POST",
    headers: {
      Cookie: `${secondCustomerRegistration.accessCookie}; ${secondCustomerRegistration.refreshCookie}`,
    },
  });

  const firstCustomer = await registerCustomer();
  const addResponse = await requestJson(baseUrl, "/api/cart", {
    method: "POST",
    headers: { Cookie: firstCustomer.accessCookie },
    body: makeCartBody(),
  });
  assert.equal(addResponse.response.status, 200);

  const logout = await requestJson(baseUrl, "/api/auth/logout", {
    method: "POST",
    headers: {
      Cookie: `${firstCustomer.accessCookie}; ${firstCustomer.refreshCookie}`,
    },
  });
  assert.equal(logout.response.status, 200);

  const login = await requestJson(baseUrl, "/api/auth/login", {
    method: "POST",
    body: {
      email: "second-contract-customer@example.invalid",
      password: customer.password,
    },
  });
  assert.equal(login.response.status, 200);
  const secondCustomerAccessCookie = getCookie(login.response, "accessToken");
  const secondCart = await requestJson(baseUrl, "/api/cart", {
    headers: { Cookie: secondCustomerAccessCookie },
  });

  assert.equal(secondCart.response.status, 200);
  assert.deepEqual(secondCart.body.cart, []);
  assert.equal(carts.size, 2);
  assert.deepEqual(
    [...carts.values()].map((cart) => cart.items.length).sort(),
    [0, 1],
  );
});

test("guest order rejects an out-of-stock variant with 409 and does not save", async (t) => {
  const { orders, products, calls } = stubModels(t);
  addOrderProduct(products, "out_of_stock");
  const body = makeOrderBody();
  body.items[0].availability = "in_stock";
  body.items[0].stock = 999;

  const { response } = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders(),
    body,
  });

  assert.equal(response.status, 409);
  assert.equal(calls.orderSaves, 0);
  assert.equal(orders.size, 0);
});

test("order creation returns 404 when the requested variant does not exist", async (t) => {
  const { orders, products, calls } = stubModels(t);
  addOrderProduct(products);
  const body = makeOrderBody();
  body.items[0].variant.sku = "missing-sku";

  const { response } = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders(),
    body,
  });

  assert.equal(response.status, 404);
  assert.equal(calls.orderSaves, 0);
  assert.equal(orders.size, 0);
});

test("order checkout rechecks availability after the variant was added to cart", async (t) => {
  const { carts, orders, products, calls } = stubModels(t);
  addOrderProduct(products);
  const { accessCookie } = await registerCustomer();

  const cartResponse = await requestJson(baseUrl, "/api/cart", {
    method: "POST",
    headers: { Cookie: accessCookie },
    body: makeCartBody(),
  });
  assert.equal(cartResponse.response.status, 200);

  products.get(ORDER_PRODUCT_ID).variants[0].availability = "out_of_stock";
  const orderResponse = await requestJson(baseUrl, "/api/orders", {
    method: "POST",
    headers: makeOrderHeaders(),
    body: makeOrderBody(),
  });

  assert.equal(orderResponse.response.status, 409);
  assert.equal(carts.size, 1);
  assert.equal(calls.orderSaves, 0);
  assert.equal(orders.size, 0);
});

test("available filter selects products by variant availability and treats empty variants as unavailable", async (t) => {
  const { products } = stubModels(t);
  products.set("available-product", {
    _id: "available-product",
    variants: [{ availability: "in_stock" }],
  });
  products.set("unavailable-product", {
    _id: "unavailable-product",
    variants: [{ availability: "out_of_stock" }],
  });
  products.set("empty-product", {
    _id: "empty-product",
    variants: [],
  });

  const available = await requestJson(baseUrl, "/api/products?available=true");
  const unavailable = await requestJson(baseUrl, "/api/products?available=false");

  assert.equal(available.response.status, 200);
  assert.deepEqual(available.body.map((product) => product._id), ["available-product"]);
  assert.equal(unavailable.response.status, 200);
  assert.deepEqual(
    unavailable.body.map((product) => product._id).sort(),
    ["empty-product", "unavailable-product"],
  );
});

test("cart routes reject requests without customer authentication", async (t) => {
  stubModels(t);

  const requests = [
    ["GET", "/api/cart"],
    ["POST", "/api/cart", {}],
    ["POST", "/api/cart/sync", { items: [] }],
    ["PUT", "/api/cart/synthetic-variant", { quantity: 1 }],
    ["DELETE", "/api/cart/synthetic-variant"],
    ["DELETE", "/api/cart"],
  ];

  for (const [method, path, body] of requests) {
    const { response } = await requestJson(baseUrl, path, { method, body });
    assert.equal(response.status, 401, `${method} ${path} should require customer auth`);
  }
});

test("authenticated customer can retrieve their cart", async (t) => {
  stubModels(t);
  const { accessCookie } = await registerCustomer();

  const { response, body } = await requestJson(baseUrl, "/api/cart", {
    headers: { Cookie: accessCookie },
  });

  assert.equal(response.status, 200);
  assert.deepEqual(body.cart, []);
});

test("wishlist routes reject requests without customer authentication", async (t) => {
  stubModels(t);

  const requests = [
    ["GET", "/api/wishlist"],
    ["POST", "/api/wishlist", { productId: "synthetic-product-id" }],
    ["DELETE", "/api/wishlist/synthetic-product-id"],
    ["GET", "/api/wishlist/check/synthetic-product-id"],
    ["POST", "/api/wishlist/sync", { productIds: [] }],
  ];

  for (const [method, path, body] of requests) {
    const { response } = await requestJson(baseUrl, path, { method, body });
    assert.equal(response.status, 401, `${method} ${path} should require customer auth`);
  }
});

test("wishlist uses the authenticated customer ID", async (t) => {
  const { users } = stubModels(t);
  const { accessCookie } = await registerCustomer();
  const Wishlist = require("../src/models/Wishlist");
  t.mock.method(Wishlist, "findOne", ({ userId }) => {
    assert.equal(userId, [...users.keys()][0]);
    return { populate: async () => ({ products: [] }) };
  });
  const { response, body } = await requestJson(baseUrl, "/api/wishlist", {
    headers: { Cookie: accessCookie },
  });
  assert.equal(response.status, 200);
  assert.deepEqual(body, []);
});
