const jwt = require("jsonwebtoken");
const { isCurrentSession } = require("../lib/customerSession");

// Опциональная авторизация - проверяет токен, если он есть, но не требует его
module.exports = async function optionalAuth(req, res, next) {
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
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!(await isCurrentSession(decoded))) {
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
