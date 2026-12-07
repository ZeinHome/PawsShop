const express = require("express");
const router = express.Router();
const productController = require("../controllers/product.controller");

// Получить все продукты (с фильтрацией)
router.get("/", productController.getProducts);

// Получить продукт по ID
router.get("/:id", productController.getProductById);

// Получить продукт по slug
router.get("/slug/:slug", productController.getProductBySlug);

module.exports = router;
