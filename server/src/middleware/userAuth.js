const jwt = require("jsonwebtoken");

const userAuth = (req, res, next) => {
  try {
    // Получаем токен из cookie
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: "Требуется авторизация" });
    }

    // Проверяем токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");

    // Добавляем данные пользователя в request
    req.userId = decoded.userId;
    req.userEmail = decoded.email;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Токен истёк" });
    }
    return res.status(401).json({ message: "Неверный токен" });
  }
};

module.exports = userAuth;
