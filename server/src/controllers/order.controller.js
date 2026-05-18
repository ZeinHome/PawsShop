const Order = require("../models/Order");
const Cart = require("../models/Cart");

exports.createOrder = async (req, res) => {
  try {
    // Проверяем, авторизован ли пользователь
    const userId = req.userId || null;
    const isGuest = !userId;

    console.log("createOrder called");
    console.log("req.userId:", req.userId);
    console.log("userId:", userId);
    console.log("isGuest:", isGuest);

    const { items, shippingAddress, paymentMethod, total } = req.body;

    // Валидация данных
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Корзина пуста" });
    }

    if (!shippingAddress || !paymentMethod || !total) {
      return res.status(400).json({ message: "Не все данные заполнены" });
    }

    // Для гостей требуем email в shippingAddress
    if (isGuest && !shippingAddress.email) {
      return res.status(400).json({ message: "Email обязателен для гостевого заказа" });
    }

    console.log("Creating order with userId:", userId, "isGuest:", isGuest);

    // Создание заказа
    const order = new Order({
      userId: userId || undefined,
      isGuest,
      items,
      shippingAddress,
      paymentMethod,
      total,
      status: "pending",
    });

    await order.save();

    console.log("Order created successfully:", order._id);

    // Очистка корзины только для авторизованных пользователей
    if (userId) {
      await Cart.findOneAndUpdate(
        { userId },
        { items: [] },
        { new: true }
      );
    }

    res.status(201).json({
      message: "Заказ успешно создан",
      orderId: order._id,
      order,
    });
  } catch (error) {
    console.error("Ошибка создания заказа:", error);
    res.status(500).json({ message: "Ошибка сервера при создании заказа" });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const userId = req.userId;
    console.log("getUserOrders called for userId:", userId);

    // Проверим все заказы в базе
    const allOrders = await Order.find({});
    console.log("Total orders in DB:", allOrders.length);
    console.log("All orders:", allOrders.map(o => ({
      _id: o._id,
      userId: o.userId,
      isGuest: o.isGuest,
      total: o.total,
      createdAt: o.createdAt
    })));

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .populate("items.productId");

    console.log("Found orders for user:", orders.length);

    res.json({ orders });
  } catch (error) {
    console.error("Ошибка получения заказов:", error);
    res.status(500).json({ message: "Ошибка сервера при получении заказов" });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.userId;

    const order = await Order.findOne({ _id: orderId, userId })
      .populate("items.productId");

    if (!order) {
      return res.status(404).json({ message: "Заказ не найден" });
    }

    res.json(order);
  } catch (error) {
    console.error("Ошибка получения заказа:", error);
    res.status(500).json({ message: "Ошибка сервера при получении заказа" });
  }
};
