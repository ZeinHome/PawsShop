import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { after, before, beforeEach, test } from "node:test";
import express from "express";
import { listen, close } from "../../server/test/helpers/http.js";

// Exercise the actual Axios adapters over HTTP, including serialization and retries.
const requests = [];
let server, authApi, admin, cartApiService, orderApi;

before(async () => {
  const app = express();
  app.use(express.json({
    verify(req, res, bytes) {
      req.rawJson = bytes.toString();
    },
  }));
  app.use((req, res) => {
    const path = req.path;
    const first = !requests.some((request) => request.path === path);
    requests.push({
      path,
      method: req.method,
      raw: req.rawJson ?? "",
      length: req.get("content-length"),
      body: req.body,
      key: req.get("idempotency-key"),
      guest: req.get("guest-order-token"),
    });
    if (first && ["/api/admin/auth/me", "/api/orders"].includes(path)) {
      return res.sendStatus(401);
    }
    res.json({ cart: [] });
  });
  const local = await listen(app);
  server = local.server;
  process.env.NEXT_PUBLIC_API_URL = local.baseUrl + "/api";
  process.env.NO_PROXY = "127.0.0.1";

  // Resolve the two Next.js imports only while loading the client modules.
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "@shared/api/api" || specifier === "./api") {
        return next(new URL("../src/shared/api/api.js", import.meta.url).href, context);
      }
      return next(specifier, context);
    },
  });
  try {
    ({ authApi } = await import("../src/features/authentication/api/authApi.js"));
    ({ orderApi } = await import("../src/shared/api/orderApi.js"));
    ({ cartApiService } = await import("../src/shared/api/cartApi.js"));
    admin = await import("../../admin-panel/lib/api.js");
  } finally {
    hooks.deregister();
  }
});

after(async () => {
  if (server) await close(server);
});
beforeEach(() => { requests.length = 0; });

function assertEmptyPost(request, path) {
  assert.equal(request.method, "POST");
  assert.equal(request.path, path);
  assert.equal(request.raw, "");
  assert.equal(Number(request.length ?? 0), 0);
}

test("customer refresh and logout send zero bytes", async () => {
  await authApi.refresh();
  await authApi.logout();
  assert.equal(requests.length, 2);
  assertEmptyPost(requests[0], "/api/auth/refresh");
  assertEmptyPost(requests[1], "/api/auth/logout");
});

test("admin session check after 401 and logout send no JSON null", async () => {
  await admin.getAdminSession();
  await admin.logoutAdmin();
  assert.equal(requests.length, 4);
  assert.equal(requests[0].path, "/api/admin/auth/me");
  assertEmptyPost(requests[1], "/api/admin/auth/refresh");
  assert.equal(requests[2].path, "/api/admin/auth/me");
  assertEmptyPost(requests[3], "/api/admin/auth/logout");
});

test("cart and guest sync send objects and preserve the sync key", async () => {
  const item = { productId: "507f1f77bcf86cd799439011", quantity: 2, variant: { sku: "small" } };
  const key = "00000000-0000-4000-8000-000000000001";
  await cartApiService.addToCart(item);
  await cartApiService.syncCart([item], key);
  assert.deepEqual(requests.map(({ path }) => path), ["/api/cart/", "/api/cart/sync"]);
  assert.deepEqual(requests[0].body, item);
  assert.deepEqual(requests[1].body, { items: [item] });
  assert.equal(requests[1].key, key);
});

test("order replay after empty refresh preserves bytes, nested null and keys", async () => {
  const payload = { items: [{ quantity: 1 }], shippingAddress: { comment: null } };
  const idempotencyKey = "a".repeat(64);
  const guestOrderToken = "b".repeat(64);
  await orderApi.createOrder(payload, { idempotencyKey, guestOrderToken });
  assert.equal(requests.length, 3);
  assertEmptyPost(requests[1], "/api/auth/refresh");
  for (const request of [requests[0], requests[2]]) {
    assert.equal(request.method, "POST");
    assert.equal(request.path, "/api/orders");
    assert.equal(request.raw, JSON.stringify(payload));
    assert.deepEqual(request.body, payload);
    assert.equal(request.key, idempotencyKey);
    assert.equal(request.guest, guestOrderToken);
  }
});
