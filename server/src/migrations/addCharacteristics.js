require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");

// Подключение к базе данных
const MONGODB_URI =
  process.env.MONGO_URI ||
  "mongodb://localhost:27017/pawsshoop";

async function migrateProducts() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Найти все продукты, у которых нет поля characteristics
    const products = await Product.find({
      characteristics: { $exists: false },
    });

    console.log(
      `Found ${products.length} products without characteristics field`,
    );

    // Обновить каждый продукт
    for (const product of products) {
      product.characteristics = new Map();
      await product.save();
      console.log(
        `Updated product: ${product.slug}`,
      );
    }

    console.log(
      "Migration completed successfully!",
    );
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrateProducts();
