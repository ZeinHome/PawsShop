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

// Новая функция для получения статистики по месяцам
exports.getMonthlyStats = async (req, res) => {
  try {
    // Получаем данные за последние 6 месяцев
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          status: { $ne: "cancelled" } // Исключаем отмененные заказы
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 }
      }
    ]);

    // Форматируем данные для фронтенда
    const monthNames = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];

    const formattedData = monthlyData.map(item => ({
      month: monthNames[item._id.month - 1],
      year: item._id.year,
      revenue: Math.round(item.revenue),
      orders: item.orders
    }));

    res.json(formattedData);
  } catch (error) {
    console.error("Error fetching monthly stats:", error);
    res.status(500).json({ message: "Ошибка при получении статистики по месяцам" });
  }
};

// Новая функция для получения продаж по категориям
exports.getCategoryStats = async (req, res) => {
  try {
    const categoryData = await Order.aggregate([
      {
        $match: {
          status: { $ne: "cancelled" } // Исключаем отмененные заказы
        }
      },
      {
        $unwind: "$items" // Разворачиваем массив товаров
      },
      {
        $match: {
          "items.category": { $exists: true, $ne: null } // Только товары с категорией
        }
      },
      {
        $group: {
          _id: "$items.category",
          sales: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          quantity: { $sum: "$items.quantity" }
        }
      },
      {
        $sort: { sales: -1 } // Сортируем по убыванию продаж
      },
      {
        $limit: 5 // Топ 5 категорий
      }
    ]);

    // Маппинг категорий на русские названия
    const categoryNames = {
      'dogs': 'Собаки',
      'cats': 'Кошки',
      'dry_food': 'Сухой корм',
      'wet_food': 'Влажный корм',
      'treats': 'Лакомства',
      'fillers': 'Наполнители',
      'toilets': 'Туалеты',
      'toys': 'Игрушки',
      'ammunition': 'Амуниция',
      'carriers': 'Переноски',
      'aquarium': 'Аквариумы',
      'pond': 'Пруды'
    };

    const formattedData = categoryData.map(item => ({
      name: categoryNames[item._id] || item._id || 'Без категории',
      sales: Math.round(item.sales),
      quantity: item.quantity
    }));

    res.json(formattedData);
  } catch (error) {
    console.error("Error fetching category stats:", error);
    res.status(500).json({ message: "Ошибка при получении статистики по категориям" });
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
      { returnDocument: "after" }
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
