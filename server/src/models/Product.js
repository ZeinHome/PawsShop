const mongoose = require("mongoose");

const VariantSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
    },

    sku: {
      type: String,
      required: true,
    },

    price: {
      current: {
        type: Number,
        required: true,
      },
      old: {
        type: Number,
        default: null,
      },
      currency: {
        type: String,
        default: "UAH",
      },
    },

    availability: {
      type: String,
      enum: ["in_stock", "out_of_stock"],
      required: true,
    },

    stock: {
      type: Number,
      // Legacy value retained for the explicit availability migration only.
    },
  },
  { _id: false },
);

const ProductSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
    },

    code: {
      type: String,
    },

    isPopular: {
      type: Boolean,
      default: false,
    },

    title: {
      ru: { type: String, required: true },
      uk: { type: String, required: true },
    },

    description: {
      ru: { type: String },
      uk: { type: String },
    },

    category: {
      type: String,
      required: true,
    },

    subcategory: {
      type: String,
    },

    brand: {
      slug: { type: String },
      name: {
        ru: String,
        uk: String,
      },
    },

    images: [
      {
        type: String,
        default: [],
      },
    ],

    variants: {
      type: [VariantSchema],
      required: true,
    },

    filters: {
      flavors: [String], // Вкусы: ["курица", "лосось", "говядина"]
      age: [String], // Возраст: ["щенок", "взрослый", "пожилой"]
      size: [String], // Размер животного: ["маленький", "средний", "больший"]
      special: [String], // Особенности: ["гипоаллергенный", "беззерновой", "органический"]
    },

    characteristics: {
      type: Map,
      of: String,
      default: {},
    },

    properties: {
      type: Map,
      of: [String],
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

ProductSchema.index({ category: 1 });
ProductSchema.index({ subcategory: 1 });
ProductSchema.index({ "brand.slug": 1 });

module.exports = mongoose.model(
  "Product",
  ProductSchema,
);
