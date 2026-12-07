const express = require("express");
const { rateLimit } = require("express-rate-limit");
const adminAuthController = require("../controllers/adminAuth.controller");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Слишком много попыток входа. Попробуйте позже." },
});

router.post("/login", loginRateLimit, adminAuthController.login);
router.post("/refresh", adminAuthController.refresh);
router.post("/logout", adminAuthController.logout);
router.get("/me", adminAuth, adminAuthController.me);

module.exports = router;
