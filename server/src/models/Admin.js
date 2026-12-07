const mongoose = require("mongoose");

const bcryptHashPattern = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

const AdminSchema = new mongoose.Schema(
  {
    login: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 128,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
      match: bcryptHashPattern,
    },
    role: {
      type: String,
      required: true,
      enum: ["admin"],
      default: "admin",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Admin", AdminSchema);
