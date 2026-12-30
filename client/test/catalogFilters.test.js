import assert from "node:assert/strict";
import { test } from "node:test";
import {
  catalogOptions,
  toggleValue,
} from "../src/features/filters/model/catalogOptions.js";
import {
  filterProducts,
  lowestVariant,
  readFilters,
} from "../src/shared/lib/utils/filterProducts.js";

const variant = (current, old, availability = "in_stock") => ({
  price: { current, old },
  availability,
});
const products = [
  {
    category: "cats",
    subcategory: "dry",
    brand: { slug: "a", name: { uk: "Альфа", ru: "Альфа" } },
    variants: [variant(450), variant(90, 120)],
  },
  {
    category: "cats",
    subcategory: "wet",
    brand: { slug: "b", name: { uk: "Бета", ru: "Бета" } },
    isPopular: true,
    variants: [variant(20, 30, "out_of_stock"), variant(105.5)],
  },
  {
    category: "dogs",
    subcategory: "dry",
    brand: { slug: "a", name: { uk: "Альфа", ru: "Альфа" } },
    variants: [variant(70, 85, "out_of_stock")],
  },
];
const select = (query) => filterProducts(products, new URLSearchParams(query));

test("multiple subcategories and brands combine within a category", () => {
  const query = "category=cats&subcategory=dry&subcategory=wet";
  assert.deepEqual(select(query + "&brand=a&brand=b"), products.slice(0, 2));
  assert.deepEqual(select(query + "&brand=b"), [products[1]]);
  assert.deepEqual(select("category=dogs&subcategory=wet"), []);
  assert.deepEqual(select("category=all&brand=b,a,b"), products);
  assert.deepEqual(toggleValue(["a", "b"], "a"), ["b"]);
  assert.deepEqual(toggleValue(["a"], "b"), ["a", "b"]);
});

test("current prices are inclusive and filtering preserves original packs", () => {
  const before = structuredClone(products);
  const result = select("minPrice=90&maxPrice=105,50");
  assert.deepEqual(
    result.map((p) => p.variants),
    [[variant(90, 120)], [variant(105.5)]],
  );
  assert.deepEqual(select("minPrice=120&maxPrice=120"), []);
  assert.deepEqual(products, before);
});

test("sale, stock and price must match the very same variant", () => {
  assert.deepEqual(select("category=cats&sale=true&minPrice=100"), []);
  assert.deepEqual(select("sale=true&available=true&popular=true"), []);
  assert.deepEqual(select("sale=true&available=false"), [products[2]]);
  assert.deepEqual(select("popular=true"), [products[1]]);
});

test("both price orders use the cheapest matching in-stock pack first", () => {
  const prices = (q) =>
    select(q).map((p) => lowestVariant(p.variants).price.current);
  assert.deepEqual(prices("sort=price-asc"), [70, 90, 105.5]);
  assert.deepEqual(prices("sort=price-desc"), [105.5, 90, 70]);
  assert.deepEqual(prices("sort=price-desc&minPrice=100"), [450, 105.5]);
  assert.deepEqual(prices("sort=price-asc&available=true"), [90, 105.5]);
  assert.deepEqual(select(""), products);
});

test("catalog options deduplicate brands and cover every current price", () => {
  const options = catalogOptions(products, "uk");
  assert.deepEqual(
    options.brands.map((b) => b.label),
    ["Альфа", "Бета"],
  );
  assert.deepEqual(options.bounds, { min: 20, max: 450 });
  assert.deepEqual(catalogOptions([], "ru").bounds, { min: 0, max: 0 });
  assert.equal(options.hasPopular, true);
});

test("zero is a valid price and malformed filters do not hide the catalog", () => {
  const params = new URLSearchParams("minPrice=0&maxPrice=oops&sort=unknown");
  assert.equal(readFilters(params).minPrice, 0);
  assert.equal(readFilters(params).maxPrice, null);
  assert.deepEqual(select("minPrice=-1&maxPrice=oops&sort=unknown"), products);
  assert.deepEqual(select("maxPrice=0"), []);
});
