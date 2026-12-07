const express = require("express");
const router = express.Router();
const productController = require("../controllers/product.controller");
const adminAuth = require("../middleware/adminAuth");

router.post("/", adminAuth, productController.createProduct);
router.put("/:id", adminAuth, productController.updateProduct);
router.delete("/:id", adminAuth, productController.deleteProduct);

module.exports = router;
