const express = require("express");
const router = express.Router();
const statsController = require("../controllers/stats.controller");
const fixOrdersController = require("../controllers/fixOrders.controller");

router.get("/stats", statsController.getStats);
router.get("/stats/monthly", statsController.getMonthlyStats);
router.get("/stats/categories", statsController.getCategoryStats);
router.get("/orders", statsController.getAllOrders);
router.patch("/orders/:orderId/status", statsController.updateOrderStatus);
router.get("/recent-orders", statsController.getRecentOrders);
router.get("/recent-users", statsController.getRecentUsers);
router.post("/fix-guest-status", fixOrdersController.fixGuestStatus);

module.exports = router;
