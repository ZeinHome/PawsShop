import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getCartItemPriceDetails,
  getCartItemTotal,
  getCartTotalPrice,
  getValidPriceDetails,
} from "../src/shared/lib/cartPricing.js";

test("current price is charged and a higher old price is displayed as a discount", () => {
  assert.deepEqual(getValidPriceDetails(12.5, 15), {
    currentPrice: 12.5,
    oldPrice: 15,
  });
});

test("old price is hidden unless it is higher than the current price", () => {
  assert.deepEqual(getValidPriceDetails(12.5, 12.5), {
    currentPrice: 12.5,
    oldPrice: null,
  });
  assert.deepEqual(getValidPriceDetails(12.5, 10), {
    currentPrice: 12.5,
    oldPrice: null,
  });
});

test("line and cart totals use current unit prices", () => {
  const items = [
    { productId: "product-1", variant: { sku: "small" }, price: 12.5, salePrice: 15, quantity: 2 },
    { productId: "product-2", variant: { sku: "large" }, price: 20, salePrice: null, quantity: 1 },
  ];

  assert.equal(getCartItemTotal(items[0]), 25);
  assert.equal(getCartTotalPrice(items), 45);
});

test("fresh price quotes replace stale cart prices and discounts", () => {
  const item = {
    productId: "product-1",
    variant: { sku: "small" },
    price: 12.5,
    salePrice: 15,
    quantity: 2,
  };
  const overrides = {
    '["product-1","small"]': { price: 18, salePrice: null },
  };

  assert.deepEqual(getCartItemPriceDetails(item, overrides), {
    currentPrice: 18,
    oldPrice: null,
  });
  assert.equal(getCartItemTotal(item, overrides), 36);
  assert.equal(getCartTotalPrice([item], overrides), 36);
});
