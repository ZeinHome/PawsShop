const Order = require("../models/Order");

exports.fixGuestStatus = async (req, res) => {
  try {
    // Находим все заказы, которые имеют userId, но помечены как гость
    const ordersToFix = await Order.find({
      userId: { $exists: true, $ne: null },
      isGuest: true
    });

    console.log(`Found ${ordersToFix.length} orders to fix`);

    // Обновляем их статус
    const result = await Order.updateMany(
      {
        userId: { $exists: true, $ne: null },
        isGuest: true
      },
      {
        $set: { isGuest: false }
      }
    );

    res.json({
      message: "Orders fixed successfully",
      matched: result.matchedCount,
      modified: result.modifiedCount
    });
  } catch (error) {
    console.error("Error fixing orders:", error);
    res.status(500).json({ message: "Ошибка при исправлении заказов" });
  }
};
