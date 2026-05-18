const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cart.controller");
const userAuth = require("../middleware/userAuth");

// Все роуты корзины требуют авторизации
router.use(userAuth);

// Получить корзину
router.get("/", cartController.getCart);

// Добавить товар в корзину
router.post("/", cartController.addToCart);

// Синхронизация корзины (merge guest cart)
router.post("/sync", cartController.syncCart);

// Обновить количество товара
router.put("/:variantId", cartController.updateCartItem);

// Удалить товар из корзины
router.delete("/:variantId", cartController.removeFromCart);

// Очистить корзину
router.delete("/", cartController.clearCart);

module.exports = router;
