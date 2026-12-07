const mongoose = require("mongoose");
const { createHash } = require("node:crypto");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const getVariantPrice = require("../lib/variantPrice");

const PAYMENT_METHODS = ["card", "cash", "online"];
const DELIVERY_METHODS = ["novaPoshta", "ukrPoshta", "pickup"];
const REQUIRED_ADDRESS_FIELDS = ["fullName", "phone", "email", "city", "address"];
const ADDRESS_HASH_FIELDS = [
  "fullName",
  "phone",
  "email",
  "deliveryMethod",
  "city",
  "address",
  "postalCode",
  "comment",
];
const IDEMPOTENCY_KEY_PATTERN = /^[a-f0-9]{64}$/i;
const GUEST_ORDER_TOKEN_PATTERN = /^[a-f0-9]{64}$/i;

const normalizeHashValue = (value) => {
  if (Array.isArray(value)) {
    return value.map(normalizeHashValue);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, normalizeHashValue(value[key])]),
    );
  }

  return typeof value === "string" ? value.trim() : value ?? null;
};

const createOrderPayloadHash = (items, shippingAddress, paymentMethod) => {
  const significantItems = Array.isArray(items)
    ? items.map((item) => ({
      productId: typeof item?.productId === "string"
        ? item.productId.toLowerCase()
        : item?.productId ?? null,
      sku: typeof item?.variant?.sku === "string"
        ? item.variant.sku.trim()
        : item?.variant?.sku ?? null,
      quantity: item?.quantity ?? null,
    })).sort((left, right) => (
      JSON.stringify(left) < JSON.stringify(right)
        ? -1
        : JSON.stringify(left) > JSON.stringify(right) ? 1 : 0
    ))
    : normalizeHashValue(items);
  const significantAddress = shippingAddress
    && typeof shippingAddress === "object"
    && !Array.isArray(shippingAddress)
    ? Object.fromEntries(ADDRESS_HASH_FIELDS.map((field) => [
      field,
      normalizeHashValue(shippingAddress[field]),
    ]))
    : normalizeHashValue(shippingAddress);

  return createHash("sha256")
    .update(JSON.stringify({
      items: significantItems,
      shippingAddress: significantAddress,
      paymentMethod: normalizeHashValue(paymentMethod),
    }))
    .digest("hex");
};

const normalizeOrderLine = (item) => ({
  productId: String(item?.productId || "").toLowerCase(),
  sku: typeof item?.variant?.sku === "string" ? item.variant.sku.trim() : "",
  quantity: item?.quantity ?? null,
});

const getSortedOrderLines = (items) => items
  .map(normalizeOrderLine)
  .sort((left, right) => {
    const leftValue = JSON.stringify(left);
    const rightValue = JSON.stringify(right);
    return leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0;
  });

const cartMatchesOrder = (cart, orderItems) => (
  JSON.stringify(getSortedOrderLines(cart.items || []))
  === JSON.stringify(getSortedOrderLines(orderItems))
);

const clearOrderCartSafely = async (order, userId) => {
  if (!userId || order.isGuest) {
    return { status: "not-required", cart: null };
  }

  if (
    !order.cartSnapshotId
    || !Number.isSafeInteger(order.cartSnapshotRevision)
  ) {
    return { status: "not-attempted", cart: null };
  }

  try {
    if (!order.cartSnapshotMatchesOrder) {
      const currentCart = await Cart.findOne({ userId });
      return {
        status: "mismatch",
        cart: currentCart?.items || null,
      };
    }

    const expectedRevision = order.cartSnapshotRevision;
    const filter = {
      _id: order.cartSnapshotId,
      userId,
    };

    if (expectedRevision === 0) {
      filter.$or = [
        { syncRevision: 0 },
        { syncRevision: { $exists: false } },
      ];
    } else {
      filter.syncRevision = expectedRevision;
    }

    const clearedCart = await Cart.findOneAndUpdate(
      filter,
      {
        $set: { items: [] },
        $inc: { syncRevision: 1 },
      },
      { new: true, runValidators: true },
    );

    if (clearedCart) {
      return { status: "cleared", cart: clearedCart.items };
    }

    const currentCart = await Cart.findOne({ userId });
    if (!currentCart || String(currentCart._id) !== String(order.cartSnapshotId)) {
      return { status: "conflict", cart: currentCart?.items || null };
    }

    const currentRevision = currentCart.syncRevision || 0;
    if (
      currentRevision === expectedRevision + 1
      && Array.isArray(currentCart.items)
      && currentCart.items.length === 0
    ) {
      return { status: "already-cleared", cart: currentCart.items };
    }

    return { status: "conflict", cart: currentCart.items };
  } catch (error) {
    console.error("Order saved, but cart cleanup failed:", error);
    return { status: "failed", cart: null };
  }
};

const sendExistingOrder = async (res, order, payloadHash, userId) => {
  if (!order) return false;

  if (order.idempotencyHash !== payloadHash) {
    res.status(409).json({
      message: "Ключ идемпотентности уже использован для другого заказа",
    });
    return true;
  }

  const cartCleanup = await clearOrderCartSafely(order, userId);
  res.status(200).json({
    message: "Заказ уже создан",
    orderId: order._id,
    order,
    cartCleanup,
  });
  return true;
};

exports.createOrder = async (req, res) => {
  try {
    const userId = req.userId || null;
    const isGuest = !userId;
    const { items, shippingAddress, paymentMethod } = req.body || {};
    const rawIdempotencyKey = req.get("Idempotency-Key");

    if (!IDEMPOTENCY_KEY_PATTERN.test(rawIdempotencyKey || "")) {
      return res.status(400).json({ message: "Некорректный ключ заказа" });
    }

    const idempotencyKey = rawIdempotencyKey.toLowerCase();
    const guestOrderToken = req.get("Guest-Order-Token");
    if (isGuest && !GUEST_ORDER_TOKEN_PATTERN.test(guestOrderToken || "")) {
      return res.status(400).json({ message: "Некорректный токен гостевого заказа" });
    }

    const idempotencyOwner = userId
      ? `user:${String(userId)}`
      : `guest:${createHash("sha256")
        .update(guestOrderToken.toLowerCase())
        .digest("hex")}`;
    const idempotencyHash = createOrderPayloadHash(
      items,
      shippingAddress,
      paymentMethod,
    );
    const idempotencyFilter = { idempotencyOwner, idempotencyKey };
    const existingOrder = await Order.findOne(idempotencyFilter);

    if (await sendExistingOrder(res, existingOrder, idempotencyHash, userId)) return;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Корзина пуста" });
    }

    if (
      !shippingAddress
      || typeof shippingAddress !== "object"
      || Array.isArray(shippingAddress)
      || REQUIRED_ADDRESS_FIELDS.some((field) => (
        typeof shippingAddress[field] !== "string"
        || !shippingAddress[field].trim()
      ))
      || !PAYMENT_METHODS.includes(paymentMethod)
      || (
        shippingAddress.deliveryMethod
        && !DELIVERY_METHODS.includes(shippingAddress.deliveryMethod)
      )
    ) {
      return res.status(400).json({ message: "Не все данные заполнены" });
    }

    const invalidItem = items.some((item) => (
      !item
      || typeof item !== "object"
      || Array.isArray(item)
      || typeof item.productId !== "string"
      || !mongoose.isValidObjectId(item.productId)
      || !Number.isSafeInteger(item.quantity)
      || item.quantity < 1
      || !item.variant
      || typeof item.variant.sku !== "string"
      || !item.variant.sku.trim()
    ));

    if (invalidItem) {
      return res.status(400).json({ message: "Некорректные данные товара в заказе" });
    }

    const productIds = [...new Set(items.map((item) => item.productId))];
    const products = await Product.find({ _id: { $in: productIds } })
      .select("title category images variants");
    const productsById = new Map(
      products.map((product) => [String(product._id), product]),
    );
    const orderItems = [];
    const priceQuotes = [];
    let hasPriceChanges = false;

    for (const item of items) {
      const product = productsById.get(item.productId);

      if (!product) {
        return res.status(404).json({ message: "Один из товаров не найден" });
      }

      const variant = product.variants?.find(
        (productVariant) => productVariant.sku === item.variant.sku.trim(),
      );

      if (!variant) {
        return res.status(404).json({ message: "Вариант товара не найден" });
      }

      if (variant.availability !== "in_stock") {
        return res.status(409).json({ message: "Выбранный вариант отсутствует в наличии" });
      }

      const priceDetails = getVariantPrice(variant);
      if (!priceDetails) {
        return res.status(409).json({ message: "Не удалось подтвердить цену товара" });
      }

      if (
        !Number.isFinite(item.price)
        || item.price !== priceDetails.price
      ) {
        hasPriceChanges = true;
      }

      priceQuotes.push({
        productId: String(product._id),
        sku: variant.sku,
        currentPrice: priceDetails.price,
        oldPrice: priceDetails.salePrice,
      });

      const productTitle = typeof product.title === "string"
        ? product.title
        : product.title && (product.title.uk || product.title.ru);

      orderItems.push({
        productId: product._id,
        title: productTitle,
        price: priceDetails.price,
        quantity: item.quantity,
        image: product.images?.[0] || "",
        category: product.category,
        variant: {
          label: variant.label,
          sku: variant.sku,
        },
      });
    }

    const total = Math.round(
      orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100,
    ) / 100;

    if (!Number.isFinite(total)) {
      return res.status(400).json({ message: "Некорректная сумма заказа" });
    }

    if (hasPriceChanges) {
      return res.status(409).json({
        code: "PRICE_CHANGED",
        message: "Цена товара изменилась. Проверьте обновленную сумму и подтвердите заказ повторно.",
        priceQuotes,
        total,
      });
    }

    const cartSnapshot = userId ? await Cart.findOne({ userId }) : null;
    const cartSnapshotRevision = cartSnapshot
      ? cartSnapshot.syncRevision ?? 0
      : undefined;
    const hasValidCartRevision = Number.isSafeInteger(cartSnapshotRevision)
      && cartSnapshotRevision >= 0;

    const order = new Order({
      userId: userId || undefined,
      isGuest,
      idempotencyOwner,
      idempotencyKey,
      idempotencyHash,
      cartSnapshotId: cartSnapshot?._id,
      cartSnapshotRevision: hasValidCartRevision
        ? cartSnapshotRevision
        : undefined,
      cartSnapshotMatchesOrder: cartSnapshot
        ? cartMatchesOrder(cartSnapshot, items)
        : undefined,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      total,
      status: "pending",
    });

    try {
      await order.save();
    } catch (error) {
      if (error.code !== 11000) throw error;

      const duplicateOrder = await Order.findOne(idempotencyFilter);
      if (await sendExistingOrder(res, duplicateOrder, idempotencyHash, userId)) {
        return;
      }

      throw error;
    }

    const cartCleanup = await clearOrderCartSafely(order, userId);

    res.status(201).json({
      message: "Заказ успешно создан",
      orderId: order._id,
      order,
      cartCleanup,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Некорректные данные заказа" });
    }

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
