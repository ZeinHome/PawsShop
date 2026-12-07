const jwt = require("jsonwebtoken");

// Опциональная авторизация - проверяет токен, если он есть, но не требует его
module.exports = function optionalAuth(req, res, next) {
  const cookies = req.cookies || {};
  const hasAccessCookie = Object.prototype.hasOwnProperty.call(cookies, "accessToken");

  if (!hasAccessCookie) {
    req.userId = null;
    return next();
  }

  const token = cookies.accessToken;
  if (typeof token !== "string" || !token.trim()) {
    return res.status(401).json({ message: "Неверный токен" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
    if (
      !decoded
      || typeof decoded !== "object"
      || typeof decoded.userId !== "string"
      || !decoded.userId.trim()
    ) {
      return res.status(401).json({ message: "Неверный токен" });
    }

    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    next();
  } catch (error) {
    const message = error.name === "TokenExpiredError"
      ? "Токен истёк"
      : "Неверный токен";
    return res.status(401).json({ message });
  }
};
