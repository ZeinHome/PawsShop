import assert from "node:assert/strict";
import { test } from "node:test";
import { getSaleProducts, getSaleVariant } from "../src/shared/lib/utils/getSaleProducts.js";

test("sale requires a real reduction on the same variant", () => {
  const sale = { isPopular: true, variants: [{ price: { old: 120, current: 90 } }] };
  const products = [
    { isPopular: true, variants: [{ price: { current: 100 } }] },
    { variants: [{ price: { old: 60, current: 65 } }, { price: { current: 25 } }] },
    { variants: [{ price: { old: 90, current: 90 } }] },
    { variants: [{ price: { old: 50 } }] },
    sale,
  ];
  assert.deepEqual(getSaleProducts(products), [sale]);
});

test("sale cards prefer a discounted variant in stock without reordering options", () => {
  const variants = [
    { availability: "in_stock", price: { current: 20 } },
    { availability: "out_of_stock", price: { old: 80, current: 70 } },
    { availability: "in_stock", price: { old: 100, current: 90 } },
  ];
  assert.equal(getSaleVariant(variants), variants[2]);
  assert.equal(variants[0].price.current, 20);
  assert.equal(getSaleVariant([]), undefined);
});
