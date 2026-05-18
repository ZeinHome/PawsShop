const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/category.controller");

// Получить все категории
router.get("/", categoryController.getAllCategories);

// Получить категорию по slug
router.get("/:slug", categoryController.getCategoryBySlug);

// Создать категорию
router.post("/", categoryController.createCategory);

// Обновить категорию
router.put("/:slug", categoryController.updateCategory);

// Удалить категорию
router.delete("/:slug", categoryController.deleteCategory);

module.exports = router;
