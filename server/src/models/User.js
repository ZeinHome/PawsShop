const mongoose = require("mongoose");

const AddressSchema = new mongoose.Schema({
  street: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  postalCode: {
    type: String,
    required: true,
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
}, { _id: false });

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    passwordReset: {
      type: new mongoose.Schema({
        passwordHash: String,
        requestedAt: Date,
      }, { _id: false }),
      select: false,
    },
    sessionVersion: { type: Number, default: 0, select: false },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    addresses: [AddressSchema],
    defaultDeliveryMethod: {
      type: String,
      enum: ['novaPoshta', 'ukrPoshta', 'pickup', ''],
      default: '',
    },
    defaultCity: {
      type: String,
      trim: true,
    },
    defaultAddress: {
      type: String,
      trim: true,
    },
    orders: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
    }],
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", UserSchema);
