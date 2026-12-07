const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/category.controller");
const adminAuth = require("../middleware/adminAuth");

router.post("/", adminAuth, categoryController.createCategory);
router.put("/:slug", adminAuth, categoryController.updateCategory);
router.delete("/:slug", adminAuth, categoryController.deleteCategory);

module.exports = router;
