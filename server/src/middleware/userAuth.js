const jwt = require("jsonwebtoken");
const { isCurrentSession } = require("../lib/customerSession");

const userAuth = async (req, res, next) => {
  try {
    // Получаем токен из cookie
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: "Требуется авторизация" });
    }

    // Проверяем токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!(await isCurrentSession(decoded))) {
      return res.status(401).json({ message: "Сессия завершена" });
    }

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
