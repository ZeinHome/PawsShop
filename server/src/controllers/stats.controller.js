const Order = require("../models/Order");
const User = require("../models/User");

exports.getStats = async (req, res) => {
  try {
    // Получаем общее количество пользователей
    const totalUsers = await User.countDocuments();

    // Получаем общее количество заказов
    const totalOrders = await Order.countDocuments();

    // Получаем общую выручку
    const revenueResult = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$total" }
        }
      }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Получаем количество заказов по статусам
    const ordersByStatus = await Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const statusCounts = {
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0
    };

    ordersByStatus.forEach(item => {
      statusCounts[item._id] = item.count;
    });

    res.json({
      totalUsers,
      totalOrders,
      totalRevenue,
      ordersByStatus: statusCounts
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ message: "Ошибка при получении статистики" });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("userId", "firstName lastName email")
      .lean();

    res.json(orders);
  } catch (error) {
    console.error("Error fetching all orders:", error);
    res.status(500).json({ message: "Ошибка при получении заказов" });
  }
};

exports.getRecentOrders = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("userId", "firstName lastName email")
      .lean();

    res.json(orders);
  } catch (error) {
    console.error("Error fetching recent orders:", error);
    res.status(500).json({ message: "Ошибка при получении заказов" });
  }
};

exports.getRecentUsers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const users = await User.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("-password")
      .lean();

    res.json(users);
  } catch (error) {
    console.error("Error fetching recent users:", error);
    res.status(500).json({ message: "Ошибка при получении пользователей" });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    // Валидация статуса
    const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Неверный статус заказа" });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    ).populate("userId", "firstName lastName email");

    if (!order) {
      return res.status(404).json({ message: "Заказ не найден" });
    }

    res.json(order);
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ message: "Ошибка при обновлении статуса заказа" });
  }
};
