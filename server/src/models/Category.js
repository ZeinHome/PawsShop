const mongoose = require("mongoose");

const SubcategorySchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
  },
  name: {
    ru: { type: String, required: true },
    uk: { type: String, required: true },
  },
});

const CategorySchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      ru: { type: String, required: true },
      uk: { type: String, required: true },
    },
    subcategories: [SubcategorySchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Category", CategorySchema);
