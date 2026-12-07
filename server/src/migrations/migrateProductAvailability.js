const path = require("node:path");
const mongoose = require("mongoose");

const VALID_AVAILABILITY = new Set(["in_stock", "out_of_stock"]);

function createMigrationPlan(products) {
  const plan = {
    productsScanned: products.length,
    variantsPlannedInStock: 0,
    variantsPlannedOutOfStock: 0,
    variantsAlreadyMigrated: 0,
    issues: [],
    updates: [],
  };

  for (const product of products) {
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const fields = {};
    const conditions = [];

    variants.forEach((variant, index) => {
      if (!variant || typeof variant !== "object") {
        plan.issues.push({ productId: String(product._id), variantIndex: index });
        return;
      }

      if (VALID_AVAILABILITY.has(variant.availability)) {
        plan.variantsAlreadyMigrated += 1;
        return;
      }

      if (variant.availability !== undefined) {
        plan.issues.push({ productId: String(product._id), variantIndex: index });
        return;
      }

      let availability;
      if (typeof variant.stock === "number" && Number.isFinite(variant.stock) && variant.stock > 0) {
        availability = "in_stock";
      } else if (variant.stock === 0) {
        availability = "out_of_stock";
      } else {
        plan.issues.push({ productId: String(product._id), variantIndex: index });
        return;
      }

      fields[`variants.${index}.availability`] = availability;
      conditions.push({
        [`variants.${index}.availability`]: { $exists: false },
        [`variants.${index}.stock`]: variant.stock,
      });

      if (availability === "in_stock") {
        plan.variantsPlannedInStock += 1;
      } else {
        plan.variantsPlannedOutOfStock += 1;
      }
    });

    if (Object.keys(fields).length > 0) {
      plan.updates.push({
        productId: product._id,
        fields,
        conditions,
      });
    }
  }

  return plan;
}

async function runMigration({ apply = false } = {}) {
  require("dotenv").config({
    path: path.resolve(__dirname, "../../.env"),
  });

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required to run the availability migration");
  }

  await mongoose.connect(process.env.MONGO_URI);

  try {
    const Product = require("../models/Product");
    const products = await Product.collection
      .find({}, { projection: { variants: 1 } })
      .toArray();
    const plan = createMigrationPlan(products);

    console.log(`Products scanned: ${plan.productsScanned}`);
    console.log(`Variants to mark in_stock: ${plan.variantsPlannedInStock}`);
    console.log(`Variants to mark out_of_stock: ${plan.variantsPlannedOutOfStock}`);
    console.log(`Variants already migrated: ${plan.variantsAlreadyMigrated}`);
    console.log(`Unmapped variants: ${plan.issues.length}`);
    if (plan.issues.length > 0) {
      console.log("Unmapped variant references:", JSON.stringify(plan.issues));
    }

    if (!apply) {
      console.log("Dry run only. No database changes were made.");
      console.log("Review the report, then run with --apply to write availability.");
      return;
    }

    if (plan.issues.length > 0) {
      throw new Error("Migration stopped: resolve unmapped variants before applying");
    }

    if (plan.updates.length === 0) {
      console.log("No availability updates are required.");
      return;
    }

    const result = await Product.collection.bulkWrite(
      plan.updates.map(({ productId, fields, conditions }) => ({
        updateOne: {
          filter: { _id: productId, $and: conditions },
          update: { $set: fields },
        },
      })),
      { ordered: true },
    );

    console.log(`Products matched: ${result.matchedCount}`);
    console.log(`Products modified: ${result.modifiedCount}`);

    if (result.modifiedCount !== plan.updates.length) {
      throw new Error("Migration incomplete: some products changed during the migration");
    }
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--apply")) {
    console.error("Usage: node src/migrations/migrateProductAvailability.js [--apply]");
    process.exitCode = 1;
  } else {
    runMigration({ apply: args.includes("--apply") }).catch((error) => {
      console.error("Availability migration failed:", error.message);
      process.exitCode = 1;
    });
  }
}

module.exports = { createMigrationPlan };
