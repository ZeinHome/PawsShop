const User = require("../models/User");
const mongoose = require("mongoose");
const { createHash } = require("node:crypto");

// Unique _id makes concurrent refreshes single-use, even across server restarts.
const UsedRefresh = mongoose.model("UsedRefresh", new mongoose.Schema({
  _id: String,
  expiresAt: { type: Date, expires: 0, required: true },
}, { versionKey: false }));

async function consumeRefresh(token, decoded) {
  if (!Number.isSafeInteger(decoded.exp)) return false;
  try {
    await UsedRefresh.create({
      _id: createHash("sha256").update(token).digest("hex"),
      expiresAt: new Date(decoded.exp * 1000),
    });
    return true;
  } catch (error) {
    if (error.code === 11000) return false;
    throw error;
  }
}

async function isCurrentSession(decoded) {
  if (typeof decoded?.userId !== "string" || !decoded.userId) return false;
  const user = await User.findById(decoded.userId).select("sessionVersion");
  // Cookies issued before password recovery was added belong to version zero.
  return !!user && (decoded.sessionVersion ?? 0) === (user.sessionVersion ?? 0);
}

module.exports = { isCurrentSession, consumeRefresh };
