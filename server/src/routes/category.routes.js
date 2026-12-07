const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/category.controller");

// Получить все категории
router.get("/", categoryController.getAllCategories);

// Получить категорию по slug
router.get("/:slug", categoryController.getCategoryBySlug);

module.exports = router;
