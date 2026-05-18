const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.controller");
const userAuth = require("../middleware/userAuth");
const optionalAuth = require("../middleware/optionalAuth");

// Создание заказа (доступно для всех, но проверяет авторизацию если есть токен)
router.post("/", optionalAuth, orderController.createOrder);

// Получение всех заказов пользователя (требует авторизации)
router.get("/", userAuth, orderController.getUserOrders);

// Получение конкретного заказа (требует авторизации)
router.get("/:orderId", userAuth, orderController.getOrderById);

module.exports = router;
