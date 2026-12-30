const test = require("node:test");
const assert = require("node:assert/strict");
const Product = require("../src/models/Product");
const { createProduct, getProducts, updateProduct } = require("../src/controllers/product.controller");

test("popularity defaults to off and survives loading and editing a product", () => {
  const item = new Product();
  assert.equal(item.isPopular, false);
  item.isPopular = true;
  const loaded = Product.hydrate(item.toObject());
  assert.equal(loaded.isPopular, true);
  loaded.isPopular = false;
  assert.equal(loaded.toJSON().isPopular, false);
});

test("admin can create a popular product and remove the flag with a partial update", async (t) => {
  const body = {
    slug: "sample",
    title: { ru: "Корм", uk: "Корм" },
    category: "dogs",
    isPopular: true,
    variants: [{ label: "1 кг", sku: "sample-1", availability: "in_stock", price: { current: 80, old: 100 } }],
  };
  let saved;
  t.mock.method(Product.prototype, "save", async function () {
    await this.validate();
    saved = this;
  });
  let status = 200;
  let result;
  const response = {
    status(code) { status = code; return this; },
    json(data) { result = data; },
  };
  await createProduct({ body }, response);
  assert.equal(status, 201);
  assert.equal(result.isPopular, true);
  t.mock.method(Product, "findByIdAndUpdate", async (id, patch) => {
    assert.equal(id, String(saved._id));
    return saved.set(patch);
  });
  await updateProduct({ params: { id: String(saved._id) }, body: { isPopular: false } }, response);
  assert.equal(result.isPopular, false);
  assert.equal(result.variants[0].price.old, 100);
});

test("popular and sale filters combine with category and compare prices per variant", async (t) => {
  const discounted = { variants: [{ price: { current: 90, old: 110 } }] };
  const ordinary = { variants: [{ price: { current: 30 } }, { price: { current: 80, old: 80 } }] };
  t.mock.method(Product, "find", (filter) => {
    assert.equal(filter.isPopular, true);
    assert.equal(filter.category, "dogs");
    return { sort: () => [discounted, ordinary] };
  });
  let result;
  await getProducts(
    { query: { popular: "true", category: "dogs", sale: "true" } },
    { json: (body) => { result = body; } },
  );
  assert.deepEqual(result, [discounted]);
});
