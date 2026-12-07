const test = require("node:test");
const assert = require("node:assert/strict");
const Product = require("../src/models/Product");
const { createMigrationPlan } = require("../src/migrations/migrateProductAvailability");

test("Product variants require one of the two availability states without product-level status", () => {
  const availability = Product.schema.path("variants").schema.path("availability");

  assert.deepEqual(availability.enumValues, ["in_stock", "out_of_stock"]);
  assert.equal(availability.isRequired, true);
  assert.equal(Product.schema.path("availability"), undefined);
});

test("availability migration maps positive and zero legacy stock without replacing stock", () => {
  const products = [{
    _id: "product-1",
    variants: [
      { stock: 7 },
      { stock: 0 },
    ],
  }];

  const plan = createMigrationPlan(products);

  assert.equal(plan.variantsPlannedInStock, 1);
  assert.equal(plan.variantsPlannedOutOfStock, 1);
  assert.deepEqual(plan.updates[0].fields, {
    "variants.0.availability": "in_stock",
    "variants.1.availability": "out_of_stock",
  });
  assert.equal(products[0].variants[0].stock, 7);
  assert.equal(products[0].variants[1].stock, 0);
});

test("availability migration skips valid existing states and reports ambiguous legacy values", () => {
  const plan = createMigrationPlan([{
    _id: "product-2",
    variants: [
      { availability: "in_stock", stock: 0 },
      { stock: null },
    ],
  }]);

  assert.equal(plan.variantsAlreadyMigrated, 1);
  assert.equal(plan.issues.length, 1);
  assert.equal(plan.updates.length, 0);
});

test("products without variants are treated as unavailable and require no migration write", () => {
  const plan = createMigrationPlan([{ _id: "product-empty", variants: [] }]);

  assert.equal(plan.productsScanned, 1);
  assert.equal(plan.issues.length, 0);
  assert.equal(plan.updates.length, 0);
});
