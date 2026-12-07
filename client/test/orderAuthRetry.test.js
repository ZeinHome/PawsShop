import assert from "node:assert/strict";
import { test } from "node:test";
import { AxiosError } from "axios";
import { api } from "../src/shared/api/api.js";

const makeResponse = (config, status, data = {}) => ({
  config,
  data,
  headers: {},
  status,
  statusText: status === 401 ? "Unauthorized" : "OK",
});

const rejectUnauthorized = (config) => {
  const response = makeResponse(config, 401, { message: "Токен истёк" });
  return Promise.reject(new AxiosError(
    "Request failed",
    "ERR_BAD_REQUEST",
    config,
    null,
    response,
  ));
};

test("order retry after refresh reuses the same idempotency headers", async (t) => {
  const originalAdapter = api.defaults.adapter;
  const requests = [];
  api.defaults.adapter = async (config) => {
    requests.push(config);
    if (config.url === "/auth/refresh") {
      return makeResponse(config, 200);
    }
    if (config.url === "/orders" && config._retry) {
      return makeResponse(config, 201, { orderId: "order-1" });
    }
    return rejectUnauthorized(config);
  };
  t.after(() => {
    api.defaults.adapter = originalAdapter;
  });

  const result = await api.post(
    "/orders",
    { items: [] },
    {
      headers: {
        "Idempotency-Key": "a".repeat(64),
        "Guest-Order-Token": "b".repeat(64),
      },
    },
  );
  const orderRequests = requests.filter((request) => request.url === "/orders");

  assert.equal(result.data.orderId, "order-1");
  assert.equal(orderRequests.length, 2);
  assert.equal(
    orderRequests[0].headers.get("Idempotency-Key"),
    orderRequests[1].headers.get("Idempotency-Key"),
  );
  assert.equal(
    orderRequests[0].headers.get("Guest-Order-Token"),
    orderRequests[1].headers.get("Guest-Order-Token"),
  );
});

test("failed refresh is marked so checkout can show an authentication error", async (t) => {
  const originalAdapter = api.defaults.adapter;
  api.defaults.adapter = async (config) => rejectUnauthorized(config);
  t.after(() => {
    api.defaults.adapter = originalAdapter;
  });

  await assert.rejects(
    api.post(
      "/orders",
      { items: [] },
      { headers: { "Idempotency-Key": "a".repeat(64) } },
    ),
    (error) => {
      assert.equal(error.authRefreshFailed, true);
      return true;
    },
  );
});
