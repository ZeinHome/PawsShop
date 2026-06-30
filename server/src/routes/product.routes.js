const express = require("express");
const router = express.Router();
const productController = require("../controllers/product.controller");

// Получить все продукты (с фильтрацией)
router.get("/", productController.getProducts);

// Получить продукт по ID
router.get("/:id", productController.getProductById);

// Получить продукт по slug
router.get("/slug/:slug", productController.getProductBySlug);

// Создать продукт
router.post("/", productController.createProduct);

// Обновить продукт
router.put("/:id", productController.updateProduct);

// Удалить продукт
router.delete("/:id", productController.deleteProduct);

module.exports = router;
