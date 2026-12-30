const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const userAuth = require("../middleware/userAuth");
const { rateLimit } = require("express-rate-limit");
const { requestPassword } = require("../controllers/passwordReset.controller");

const recoveryLimit = (limit) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  standardHeaders: true,
  legacyHeaders: false,
  message: { code: "TOO_MANY_REQUESTS" },
});

// Публичные маршруты
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/forgot-password", recoveryLimit(5), requestPassword);
router.post("/logout", authController.logout);
router.post("/refresh", authController.refresh);

// Защищённые маршруты
router.get("/me", userAuth, authController.getMe);
router.put("/password", userAuth, recoveryLimit(10), authController.changePassword);
router.put("/profile", userAuth, authController.updateProfile);

module.exports = router;
