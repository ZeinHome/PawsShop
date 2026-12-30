const { randomBytes } = require("node:crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { createPasswordMailer } = require("../lib/passwordMail");

function readEmail(value) {
  if (typeof value !== "string" || value.length > 254) return null;
  const email = value.trim().toLowerCase();
  return /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(email) ? email : null;
}

async function deliverPassword(email, locale, send) {
  const password = randomBytes(15).toString("base64url");
  const now = Date.now();
  const passwordReset = {
    passwordHash: await bcrypt.hash(password, 10),
    requestedAt: new Date(now),
  };
  // Claim the account's one-minute delivery window even across server instances.
  const user = await User.findOneAndUpdate(
    {
      email,
      $or: [
        { "passwordReset.requestedAt": { $exists: false } },
        { "passwordReset.requestedAt": { $lte: new Date(now - 60000) } },
      ],
    },
    { $set: { passwordReset } },
    { projection: { _id: 1 } },
  );
  if (!user) return;

  try {
    await send(email, password, locale);
  } catch (error) {
    await User.updateOne(
      { _id: user._id, "passwordReset.passwordHash": passwordReset.passwordHash },
      { $unset: { passwordReset: 1 } },
    );
    throw error;
  }
}

function requestPassword(req, res) {
  const email = readEmail(req.body?.email);
  if (!email) return res.status(400).json({ code: "INVALID_EMAIL" });
  const send = createPasswordMailer();
  if (!send) return res.status(503).json({ code: "MAIL_UNAVAILABLE" });

  // Identical response and timing whether or not the account exists.
  res.status(202).json({ accepted: true });
  deliverPassword(email, req.body.locale, send).catch((error) => {
    console.error("Password recovery delivery failed", error.code || "DELIVERY_ERROR");
  });
}

module.exports = { requestPassword };
