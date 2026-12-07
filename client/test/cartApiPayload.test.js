import assert from "node:assert/strict";
import { test } from "node:test";
import { toCartItemRequest } from "../src/shared/api/cartApi.js";

test("cart API payload contains only product ID, SKU, and quantity", () => {
  assert.deepEqual(
    toCartItemRequest({
      productId: "507f1f77bcf86cd799439011",
      quantity: 2,
      name: "Forged name",
      slug: "forged-slug",
      image: "/forged.jpg",
      category: "forged-category",
      price: 0.01,
      salePrice: 999,
      variant: {
        sku: "test-sku",
        label: "Forged label",
      },
    }),
    {
      productId: "507f1f77bcf86cd799439011",
      quantity: 2,
      variant: { sku: "test-sku" },
    },
  );
});
