const mongoose = require("mongoose");

const AdminSessionSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    sessionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 16,
      maxlength: 128,
      immutable: true,
    },
    refreshTokenHash: {
      type: String,
      required: true,
      lowercase: true,
      match: /^[a-f0-9]{64}$/,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

AdminSessionSchema.index({ adminId: 1, revokedAt: 1, expiresAt: 1 });

AdminSessionSchema.virtual("isActive").get(function isActive() {
  return this.revokedAt === null
    && this.expiresAt instanceof Date
    && this.expiresAt.getTime() > Date.now();
});

module.exports = mongoose.model("AdminSession", AdminSessionSchema);
