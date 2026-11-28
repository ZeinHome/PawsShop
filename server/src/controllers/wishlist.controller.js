const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

// Получить список избранного
exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;

    let wishlist = await Wishlist.findOne({ userId }).populate("products");

    if (!wishlist) {
      wishlist = await Wishlist.create({ userId, products: [] });
    }

    res.json(wishlist.products);
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    res.status(500).json({ message: "Ошибка при получении избранного" });
  }
};

// Добавить товар в избранное
exports.addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "productId обязателен" });
    }

    // Проверяем существование товара
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Товар не найден" });
    }

    let wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({ userId, products: [productId] });
    } else {
      // Проверяем, нет ли уже в избранном
      if (!wishlist.products.includes(productId)) {
        wishlist.products.push(productId);
        await wishlist.save();
      }
    }

    await wishlist.populate("products");
    res.json(wishlist.products);
  } catch (error) {
    console.error("Error adding to wishlist:", error);
    res.status(500).json({ message: "Ошибка при добавлении в избранное" });
  }
};

// Удалить товар из избранного
exports.removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      return res.status(404).json({ message: "Избранное не найдено" });
    }

    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId
    );
    await wishlist.save();

    await wishlist.populate("products");
    res.json(wishlist.products);
  } catch (error) {
    console.error("Error removing from wishlist:", error);
    res.status(500).json({ message: "Ошибка при удалении из избранного" });
  }
};

// Проверить, есть ли товар в избранном
exports.checkInWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      return res.json({ inWishlist: false });
    }

    const inWishlist = wishlist.products.some(
      (id) => id.toString() === productId
    );

    res.json({ inWishlist });
  } catch (error) {
    console.error("Error checking wishlist:", error);
    res.status(500).json({ message: "Ошибка при проверке избранного" });
  }
};

// Синхронизация избранного (для гостей после авторизации)
exports.syncWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productIds } = req.body;

    if (!Array.isArray(productIds)) {
      return res.status(400).json({ message: "productIds должен быть массивом" });
    }

    let wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({ userId, products: [] });
    }

    // Объединяем с существующими, удаляя дубликаты
    const existingIds = wishlist.products.map((id) => id.toString());
    const newIds = productIds.filter((id) => !existingIds.includes(id));

    wishlist.products.push(...newIds);
    await wishlist.save();

    await wishlist.populate("products");
    res.json(wishlist.products);
  } catch (error) {
    console.error("Error syncing wishlist:", error);
    res.status(500).json({ message: "Ошибка при синхронизации избранного" });
  }
};
