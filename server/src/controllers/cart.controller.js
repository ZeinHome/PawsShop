const { createHash } = require("node:crypto");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const getVariantPrice = require("../lib/variantPrice");

const MAX_CART_WRITE_ATTEMPTS = 8;
const IDEMPOTENCY_KEY_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const getAvailableVariant = async (productId, sku) => {
  if (!mongoose.isValidObjectId(productId)) {
    return { status: 404, message: "Товар не найден" };
  }

  const product = await Product.findById(productId);
  if (!product) {
    return { status: 404, message: "Товар не найден" };
  }

  const variant = product.variants?.find((item) => item.sku === sku);
  if (!variant) {
    return { status: 404, message: "Вариант товара не найден" };
  }

  if (variant.availability !== "in_stock") {
    return { status: 409, message: "Выбранный вариант отсутствует в наличии" };
  }

  return { product, variant };
};

const getProductTitle = (product) => (
  typeof product.title === "string"
    ? product.title
    : product.title?.uk || product.title?.ru || ""
);

const makeCanonicalCartItem = (product, variant, quantity) => {
  const priceDetails = getVariantPrice(variant);
  if (!priceDetails) {
    return { status: 409, message: "Не удалось подтвердить цену товара" };
  }

  return {
    item: {
      productId: product._id,
      variantId: `${String(product._id)}-${variant.sku}`,
      name: getProductTitle(product),
      slug: product.slug,
      ...priceDetails,
      image: product.images?.[0] || "/placeholder.png",
      quantity,
      category: product.category,
      variant: {
        label: variant.label,
        sku: variant.sku,
      },
    },
  };
};

const resolveCartItem = async (input) => {
  if (
    !input
    || typeof input !== "object"
    || Array.isArray(input)
    || !Number.isSafeInteger(input.quantity)
    || input.quantity < 1
    || typeof input.variant?.sku !== "string"
    || !input.variant.sku.trim()
  ) {
    return { status: 400, message: "Некорректные данные товара в корзине" };
  }

  const result = await getAvailableVariant(
    input.productId,
    input.variant.sku.trim(),
  );
  if (result.status) return result;

  return makeCanonicalCartItem(
    result.product,
    result.variant,
    input.quantity,
  );
};

const isDuplicateKeyError = (error) => error?.code === 11000;

const toPlainCartItems = (items) => items.map((item) => (
  typeof item.toObject === "function" ? item.toObject() : { ...item }
));

const getCartItemsWithCurrentPrices = async (items) => {
  const plainItems = toPlainCartItems(items);
  if (plainItems.length === 0) return plainItems;

  const productIds = [...new Set(plainItems.map((item) => String(item.productId)))];
  const products = await Product.find({ _id: { $in: productIds } })
    .select("_id title slug images category variants");
  const productsById = new Map(
    products.map((product) => [String(product._id), product]),
  );

  return plainItems.map((item) => {
    const product = productsById.get(String(item.productId));
    const variant = product?.variants?.find(
      (productVariant) => productVariant.sku === item.variant?.sku,
    );
    if (!product || !variant) return item;
    const canonicalItem = makeCanonicalCartItem(
      product,
      variant,
      item.quantity,
    );
    return canonicalItem.item || item;
  });
};

const respondWithCart = async (res, message, items) => {
  const cart = await getCartItemsWithCurrentPrices(items);
  return res.json({ message, cart });
};

const makeRevisionFilter = (cart) => {
  const filter = { _id: cart._id };
  const revision = cart.syncRevision || 0;

  if (revision === 0) {
    filter.$or = [
      { syncRevision: 0 },
      { syncRevision: { $exists: false } },
    ];
  } else {
    filter.syncRevision = revision;
  }

  return filter;
};

const saveCartRevision = async (cart, items, syncOperation) => {
  const filter = makeRevisionFilter(cart);
  const update = {
    $set: { items },
    $inc: { syncRevision: 1 },
  };

  if (syncOperation) {
    filter["syncOperations.key"] = { $ne: syncOperation.key };
    update.$push = { syncOperations: syncOperation };
  }

  return Cart.findOneAndUpdate(
    filter,
    update,
    { returnDocument: "after", runValidators: true },
  );
};

const getSyncOperation = (cart, key) => (
  cart?.syncOperations?.find((operation) => operation.key === key)
);

const replyWithStoredSync = async (res, cart, operation, payloadHash) => {
  if (!operation) return false;
  if (operation.payloadHash !== payloadHash) {
    res.status(409).json({
      message: "Ключ идемпотентности уже использован для других данных",
    });
    return true;
  }

  const items = await getCartItemsWithCurrentPrices(cart.items);
  res.json({
    message: "Корзина синхронизирована",
    cart: items,
  });
  return true;
};

const getCart = async (req, res) => {
  try {
    const userId = req.userId;
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [] });
      try {
        await cart.save();
      } catch (error) {
        if (!isDuplicateKeyError(error)) throw error;
        cart = await Cart.findOne({ userId });
      }
    }

    const items = await getCartItemsWithCurrentPrices(cart.items);
    res.json({ cart: items });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({ message: "Ошибка получения корзины" });
  }
};

const addToCart = async (req, res) => {
  try {
    const userId = req.userId;
    const resolved = await resolveCartItem(req.body);
    if (resolved.status) {
      return res.status(resolved.status).json({ message: resolved.message });
    }
    const incomingItem = resolved.item;

    for (let attempt = 0; attempt < MAX_CART_WRITE_ATTEMPTS; attempt += 1) {
      let cart = await Cart.findOne({ userId });

      if (!cart) {
        cart = new Cart({
          userId,
          items: [incomingItem],
          syncRevision: 1,
        });
        try {
          await cart.save();
          return await respondWithCart(res, "Товар добавлен в корзину", cart.items);
        } catch (error) {
          if (isDuplicateKeyError(error)) continue;
          throw error;
        }
      }

      const items = toPlainCartItems(cart.items);
      const existingItemIndex = items.findIndex(
        (item) => (
          String(item.productId) === String(incomingItem.productId)
          && item.variant?.sku === incomingItem.variant.sku
        ),
      );

      if (existingItemIndex !== -1) {
        const newQuantity = items[existingItemIndex].quantity + incomingItem.quantity;
        if (!Number.isSafeInteger(newQuantity)) {
          return res.status(400).json({ message: "Некорректное количество товара" });
        }
        items[existingItemIndex] = { ...incomingItem, quantity: newQuantity };
      } else {
        items.push(incomingItem);
      }

      const updatedCart = await saveCartRevision(cart, items);
      if (updatedCart) {
        return await respondWithCart(res, "Товар добавлен в корзину", updatedCart.items);
      }
    }

    return res.status(409).json({ message: "Корзина изменилась, повторите запрос" });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ message: "Ошибка добавления товара" });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const userId = req.userId;
    const { variantId } = req.params;
    const { quantity } = req.body;

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Некорректное количество" });
    }

    for (let attempt = 0; attempt < MAX_CART_WRITE_ATTEMPTS; attempt += 1) {
      const cart = await Cart.findOne({ userId });
      if (!cart) {
        return res.status(404).json({ message: "Корзина не найдена" });
      }

      const items = toPlainCartItems(cart.items);
      const item = items.find((cartItem) => cartItem.variantId === variantId);
      if (!item) {
        return res.status(404).json({ message: "Товар не найден в корзине" });
      }

      item.quantity = quantity;
      const updatedCart = await saveCartRevision(cart, items);
      if (updatedCart) {
        return await respondWithCart(res, "Количество обновлено", updatedCart.items);
      }
    }

    return res.status(409).json({ message: "Корзина изменилась, повторите запрос" });
  } catch (error) {
    console.error("Update cart item error:", error);
    res.status(500).json({ message: "Ошибка обновления товара" });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const userId = req.userId;
    const { variantId } = req.params;

    for (let attempt = 0; attempt < MAX_CART_WRITE_ATTEMPTS; attempt += 1) {
      const cart = await Cart.findOne({ userId });
      if (!cart) {
        return res.status(404).json({ message: "Корзина не найдена" });
      }

      const items = toPlainCartItems(cart.items)
        .filter((item) => item.variantId !== variantId);
      const updatedCart = await saveCartRevision(cart, items);
      if (updatedCart) {
        return await respondWithCart(res, "Товар удален из корзины", updatedCart.items);
      }
    }

    return res.status(409).json({ message: "Корзина изменилась, повторите запрос" });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({ message: "Ошибка удаления товара" });
  }
};

const clearCart = async (req, res) => {
  try {
    const userId = req.userId;

    for (let attempt = 0; attempt < MAX_CART_WRITE_ATTEMPTS; attempt += 1) {
      const cart = await Cart.findOne({ userId });
      if (!cart) {
        return res.status(404).json({ message: "Корзина не найдена" });
      }

      const updatedCart = await saveCartRevision(cart, []);
      if (updatedCart) {
        return await respondWithCart(res, "Корзина очищена", updatedCart.items);
      }
    }

    return res.status(409).json({ message: "Корзина изменилась, повторите запрос" });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({ message: "Ошибка очистки корзины" });
  }
};

const syncCart = async (req, res) => {
  try {
    const userId = req.userId;
    const idempotencyKey = req.get("Idempotency-Key");
    const { items: guestItems } = req.body;

    if (!IDEMPOTENCY_KEY_PATTERN.test(idempotencyKey || "")) {
      return res.status(400).json({ message: "Некорректный ключ синхронизации" });
    }
    if (!Array.isArray(guestItems)) {
      return res.status(400).json({ message: "Некорректные данные корзины" });
    }

    const payloadHash = createHash("sha256")
      .update(JSON.stringify(guestItems))
      .digest("hex");
    const previouslySyncedCart = await Cart.findOne({ userId });
    const previousOperation = getSyncOperation(previouslySyncedCart, idempotencyKey);
    if (await replyWithStoredSync(
      res,
      previouslySyncedCart,
      previousOperation,
      payloadHash,
    )) {
      return;
    }

    const validatedItems = [];
    for (const guestItem of guestItems) {
      const resolved = await resolveCartItem(guestItem);
      if (resolved.status) {
        return res.status(resolved.status).json({ message: resolved.message });
      }

      const validatedItem = resolved.item;
      const existingItemIndex = validatedItems.findIndex(
        (item) => (
          String(item.productId) === String(validatedItem.productId)
          && item.variant.sku === validatedItem.variant.sku
        ),
      );

      if (existingItemIndex === -1) {
        validatedItems.push(validatedItem);
      } else {
        const quantity = validatedItems[existingItemIndex].quantity
          + validatedItem.quantity;
        if (!Number.isSafeInteger(quantity)) {
          return res.status(400).json({ message: "Некорректное количество товара" });
        }
        validatedItems[existingItemIndex].quantity = quantity;
      }
    }

    const syncOperation = { key: idempotencyKey, payloadHash };
    for (let attempt = 0; attempt < MAX_CART_WRITE_ATTEMPTS; attempt += 1) {
      const cart = await Cart.findOne({ userId });
      const existingOperation = getSyncOperation(cart, idempotencyKey);
      if (await replyWithStoredSync(res, cart, existingOperation, payloadHash)) return;

      if (!cart) {
        const newCart = new Cart({
          userId,
          items: validatedItems,
          syncRevision: 1,
          syncOperations: [syncOperation],
        });

        try {
          await newCart.save();
          return await respondWithCart(res, "Корзина синхронизирована", newCart.items);
        } catch (error) {
          if (isDuplicateKeyError(error)) continue;
          throw error;
        }
      }

      const mergedItems = toPlainCartItems(cart.items);
      for (const guestItem of validatedItems) {
        const existingItemIndex = mergedItems.findIndex(
          (item) => (
            String(item.productId) === String(guestItem.productId)
            && item.variant?.sku === guestItem.variant.sku
          ),
        );

        if (existingItemIndex !== -1) {
          const newQuantity = mergedItems[existingItemIndex].quantity
            + guestItem.quantity;
          if (!Number.isSafeInteger(newQuantity)) {
            return res.status(400).json({ message: "Некорректное количество товара" });
          }
          mergedItems[existingItemIndex] = {
            ...mergedItems[existingItemIndex],
            ...guestItem,
            quantity: newQuantity,
          };
        } else {
          mergedItems.push(guestItem);
        }
      }

      const updatedCart = await saveCartRevision(
        cart,
        mergedItems,
        syncOperation,
      );
      if (updatedCart) {
        return await respondWithCart(res, "Корзина синхронизирована", updatedCart.items);
      }
    }

    return res.status(409).json({ message: "Корзина изменилась, повторите синхронизацию" });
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
