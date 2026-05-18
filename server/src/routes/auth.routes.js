const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const userAuth = require("../middleware/userAuth");

// Публичные маршруты
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", authController.logout);
router.post("/refresh", authController.refresh);

// Защищённые маршруты
router.get("/me", userAuth, authController.getMe);
router.put("/profile", userAuth, authController.updateProfile);

module.exports = router;
