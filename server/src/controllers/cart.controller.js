const Cart = require("../models/Cart");

// Получить корзину пользователя
const getCart = async (req, res) => {
  try {
    const userId = req.userId;

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      // Создаем пустую корзину если её нет
      cart = new Cart({ userId, items: [] });
      await cart.save();
    }

    res.json({ cart: cart.items });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({ message: "Ошибка получения корзины" });
  }
};

// Добавить товар в корзину
const addToCart = async (req, res) => {
  try {
    const userId = req.userId;
    const { productId, variantId, name, slug, price, salePrice, image, quantity, stock, category, variant } = req.body;

    // Валидация
    if (!productId || !variantId || !name || !price || !quantity) {
      return res.status(400).json({ message: "Недостаточно данных для добавления товара" });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    // Проверяем, есть ли товар в корзине
    const existingItemIndex = cart.items.findIndex(
      item => item.variantId === variantId
    );

    if (existingItemIndex !== -1) {
      // Товар уже есть - увеличиваем quantity
      cart.items[existingItemIndex].quantity += quantity;

      // Не превышаем stock
      if (cart.items[existingItemIndex].quantity > stock) {
        cart.items[existingItemIndex].quantity = stock;
      }
    } else {
      // Новый товар - добавляем
      cart.items.push({
        productId,
        variantId,
        name,
        slug,
        price,
        salePrice,
        image,
        quantity,
        stock,
        category,
        variant,
      });
    }

    await cart.save();

    res.json({
      message: "Товар добавлен в корзину",
      cart: cart.items
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ message: "Ошибка добавления товара" });
  }
};

// Обновить количество товара
const updateCartItem = async (req, res) => {
  try {
    const userId = req.userId;
    const { variantId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: "Некорректное количество" });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ message: "Корзина не найдена" });
    }

    const itemIndex = cart.items.findIndex(item => item.variantId === variantId);

    if (itemIndex === -1) {
      return res.status(404).json({ message: "Товар не найден в корзине" });
    }

    // Обновляем quantity, не превышая stock
    cart.items[itemIndex].quantity = Math.min(quantity, cart.items[itemIndex].stock);

    await cart.save();

    res.json({
      message: "Количество обновлено",
      cart: cart.items
    });
  } catch (error) {
    console.error("Update cart item error:", error);
    res.status(500).json({ message: "Ошибка обновления товара" });
  }
};

// Удалить товар из корзины
const removeFromCart = async (req, res) => {
  try {
    const userId = req.userId;
    const { variantId } = req.params;

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ message: "Корзина не найдена" });
    }

    cart.items = cart.items.filter(item => item.variantId !== variantId);

    await cart.save();

    res.json({
      message: "Товар удален из корзины",
      cart: cart.items
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({ message: "Ошибка удаления товара" });
  }
};

// Очистить корзину
const clearCart = async (req, res) => {
  try {
    const userId = req.userId;

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ message: "Корзина не найдена" });
    }

    cart.items = [];
    await cart.save();

    res.json({
      message: "Корзина очищена",
      cart: []
    });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({ message: "Ошибка очистки корзины" });
  }
};

// Синхронизация корзины (merge guest cart)
const syncCart = async (req, res) => {
  try {
    const userId = req.userId;
    const { items: guestItems } = req.body;

    if (!guestItems || !Array.isArray(guestItems)) {
      return res.status(400).json({ message: "Некорректные данные корзины" });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      // Создаем новую корзину с товарами гостя
      cart = new Cart({ userId, items: guestItems });
      await cart.save();
      return res.json({
        message: "Корзина синхронизирована",
        cart: cart.items
      });
    }

    // Merge корзин
    guestItems.forEach(guestItem => {
      const existingItemIndex = cart.items.findIndex(
        item => item.variantId === guestItem.variantId
      );

      if (existingItemIndex !== -1) {
        // Товар есть - суммируем quantity
        const newQuantity = cart.items[existingItemIndex].quantity + guestItem.quantity;
        cart.items[existingItemIndex].quantity = Math.min(newQuantity, guestItem.stock);
      } else {
        // Новый товар - добавляем
        cart.items.push(guestItem);
      }
    });

    await cart.save();

    res.json({
      message: "Корзина синхронизирована",
      cart: cart.items
    });
  } catch (error) {
    console.error("Sync cart error:", error);
    res.status(500).json({ message: "Ошибка синхронизации корзины" });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  syncCart,
};
