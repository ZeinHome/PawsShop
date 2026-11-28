const express = require("express");
const router = express.Router();
const wishlistController = require("../controllers/wishlist.controller");
const userAuth = require("../middleware/userAuth");

// Все роуты требуют авторизации
router.use(userAuth);

// Получить список избранного
router.get("/", wishlistController.getWishlist);

// Добавить товар в избранное
router.post("/", wishlistController.addToWishlist);

// Удалить товар из избранного
router.delete("/:productId", wishlistController.removeFromWishlist);

// Проверить, есть ли товар в избранном
router.get("/check/:productId", wishlistController.checkInWishlist);

// Синхронизация избранного
router.post("/sync", wishlistController.syncWishlist);

module.exports = router;
