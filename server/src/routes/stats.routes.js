const express = require("express");
const router = express.Router();
const statsController = require("../controllers/stats.controller");
const fixOrdersController = require("../controllers/fixOrders.controller");
const adminAuth = require("../middleware/adminAuth");

router.get("/stats", adminAuth, statsController.getStats);
router.get("/stats/monthly", adminAuth, statsController.getMonthlyStats);
router.get("/stats/categories", adminAuth, statsController.getCategoryStats);
router.get("/orders", adminAuth, statsController.getAllOrders);
router.patch("/orders/:orderId/status", adminAuth, statsController.updateOrderStatus);
router.get("/recent-orders", adminAuth, statsController.getRecentOrders);
router.get("/recent-users", adminAuth, statsController.getRecentUsers);
router.post("/fix-guest-status", adminAuth, fixOrdersController.fixGuestStatus);

module.exports = router;
