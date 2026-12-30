const mongoose = require("mongoose");

const telegramDeliverySchema = new mongoose.Schema({
  chatId: { type: String, required: true },
  includeContacts: Boolean,
  includeAddress: Boolean,
  attempts: { type: Number, default: 0 },
  nextAttemptAt: { type: Date, default: Date.now },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  telegramDelivery: {
    type: telegramDeliverySchema,
    select: false,
    transform: () => undefined,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false, // Теперь необязательно - для гостей
  },
  idempotencyOwner: {
    type: String,
  },
  idempotencyKey: {
    type: String,
  },
  idempotencyHash: {
    type: String,
  },
  cartSnapshotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cart",
  },
  cartSnapshotRevision: {
    type: Number,
    min: 0,
  },
  cartSnapshotMatchesOrder: {
    type: Boolean,
  },
  isGuest: {
    type: Boolean,
    default: false,
  },
  items: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },
      title: {
        type: String,
        required: true,
      },
      price: {
        type: Number,
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
      },
      image: String,
      category: {
        type: String,
      },
      variant: {
        label: String,
        sku: String,
        size: String,
        color: String,
      },
    },
  ],
  shippingAddress: {
    fullName: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    deliveryMethod: {
      type: String,
      enum: ["novaPoshta", "ukrPoshta", "pickup"],
    },
    city: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    postalCode: String,
    comment: String,
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ["card", "cash", "online"],
  },
  total: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    required: true,
    enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
    default: "pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

orderSchema.index(
  { "telegramDelivery.chatId": 1, "telegramDelivery.nextAttemptAt": 1 },
  { partialFilterExpression: { "telegramDelivery.chatId": { $exists: true } } },
);

orderSchema.index(
  { idempotencyOwner: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      idempotencyKey: { $type: "string" },
    },
  },
);

module.exports = mongoose.model("Order", orderSchema);
