const jwt = require("jsonwebtoken");

// Опциональная авторизация - проверяет токен, если он есть, но не требует его
module.exports = function optionalAuth(req, res, next) {
  try {
    const token = req.cookies.accessToken;

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
      req.userId = decoded.userId;
      req.userEmail = decoded.email;
    } else {
      req.userId = null;
    }

    next();
  } catch (error) {
    // Если токен невалидный, просто продолжаем как гость
    req.userId = null;
    next();
  }
};
