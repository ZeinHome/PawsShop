const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Cart = require("../models/Cart");
const { randomUUID } = require("node:crypto");
const { isCurrentSession, consumeRefresh } = require("../lib/customerSession");

const { JWT_SECRET, JWT_REFRESH_SECRET } = process.env;

function customerProfile(user) {
  return {
    id: user._id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone ?? "",
    defaultDeliveryMethod: user.defaultDeliveryMethod ?? "",
    defaultCity: user.defaultCity ?? "",
    defaultAddress: user.defaultAddress ?? "",
  };
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}

function issueSession(res, userId, email, sessionVersion = 0) {
  const payload = { userId, email, sessionVersion };
  const options = cookieOptions();
  res.cookie("accessToken", jwt.sign(payload, JWT_SECRET, { expiresIn: "15m" }), {
    ...options, maxAge: 15 * 60 * 1000,
  });
  res.cookie("refreshToken", jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: "30d", jwtid: randomUUID() }), {
    ...options, maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

// Only replace the exact credential that was verified, even on concurrent requests.
function replacePassword(user, hash, fromEmail = false) {
  const filter = { _id: user._id, password: user.password };
  if (fromEmail) filter["passwordReset.passwordHash"] = hash;
  return User.findOneAndUpdate(filter, {
    $set: { password: hash },
    $unset: { passwordReset: 1 },
    $inc: { sessionVersion: 1 },
  }, { returnDocument: "after", projection: {
    email: 1, firstName: 1, lastName: 1, phone: 1, sessionVersion: 1,
    defaultDeliveryMethod: 1, defaultCity: 1, defaultAddress: 1,
  } });
}

// Регистрация
const register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body;

    // Проверка обязательных полей
    if (!email || !password || !firstName) {
      return res.status(400).json({ message: "Email, пароль и имя обязательны" });
    }

    // Проверка существующего пользователя
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Пользователь с таким email уже существует" });
    }

    // Хеширование пароля
    const hashedPassword = await bcrypt.hash(password, 10);

    // Создание пользователя
    const user = new User({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone,
    });

    await user.save();

    issueSession(res, user._id, user.email, user.sessionVersion);

    res.status(201).json({
      message: "Регистрация успешна",
      user: customerProfile(user),
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

// Вход
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Проверка обязательных полей
    if (typeof email !== "string" || !email || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Email и пароль обязательны" });
    }

    // Поиск пользователя
    let user = await User.findOne({ email }, "+sessionVersion +passwordReset");
    if (!user) {
      return res.status(401).json({ message: "Неверный email или пароль" });
    }

    if (!(await bcrypt.compare(password, user.password))) {
      // A public recovery request must never lock the owner out.
      const pending = user.passwordReset?.passwordHash;
      if (!pending || !(await bcrypt.compare(password, pending))) {
        return res.status(401).json({ message: "Неверный email или пароль" });
      }
      user = await replacePassword(user, pending, true);
      if (!user) return res.status(401).json({ message: "Неверный email или пароль" });
    }

    // Обновление lastLogin
    user.lastLogin = new Date();
    await user.save();

    // Получаем корзину пользователя
    let cart = await Cart.findOne({ userId: user._id });
    const cartItems = cart ? cart.items : [];

    issueSession(res, user._id, user.email, user.sessionVersion);

    res.json({
      message: "Вход выполнен успешно",
      user: customerProfile(user),
      cart: cartItems,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

// Выход
const logout = async (req, res) => {
  res.clearCookie("accessToken", cookieOptions());
  res.clearCookie("refreshToken", cookieOptions());
  const token = req.cookies.refreshToken;
  if (token) {
    try {
      await consumeRefresh(token, jwt.verify(token, JWT_REFRESH_SECRET));
    } catch (error) {
      if (!(error instanceof jwt.JsonWebTokenError)) throw error;
    }
  }
  res.json({ message: "Выход выполнен успешно" });
};

// Обновление токена
const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token не найден" });
    }

    // Проверка refresh token
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    if (!(await isCurrentSession(decoded)) || !(await consumeRefresh(refreshToken, decoded))) {
      return res.status(401).json({ message: "Сессия завершена" });
    }

    issueSession(res, decoded.userId, decoded.email, decoded.sessionVersion);
    res.json({ message: "Токен обновлён" });
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) {
      return res.status(503).json({ message: "Session service unavailable" });
    }
    res.status(401).json({ message: "Неверный refresh token" });
  }
};

// Получить текущего пользователя
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }

    res.json({ user });
  } catch (error) {
    console.error("Get me error:", error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

// Обновить профиль пользователя
const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, defaultDeliveryMethod, defaultCity, defaultAddress } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }

    // Обновляем только переданные поля
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;
    if (defaultDeliveryMethod !== undefined) user.defaultDeliveryMethod = defaultDeliveryMethod;
    if (defaultCity !== undefined) user.defaultCity = defaultCity;
    if (defaultAddress !== undefined) user.defaultAddress = defaultAddress;

    await user.save();

    res.json({
      message: "Профиль успешно обновлён",
      user: customerProfile(user),
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

async function changePassword(req, res) {
  const { currentPassword, password } = req.body ?? {};
  if (typeof currentPassword !== "string" || !currentPassword ||
      typeof password !== "string" || password.length < 6 || password.length > 64 ||
      !password.trim() || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ code: "INVALID_PASSWORD" });
  }

  try {
    const user = await User.findById(req.userId).select("password");
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(400).json({ code: "WRONG_PASSWORD" });
    }
    if (await bcrypt.compare(password, user.password)) {
      return res.status(400).json({ code: "SAME_PASSWORD" });
    }
    const updated = await replacePassword(user, await bcrypt.hash(password, 10));
    if (!updated) return res.status(409).json({ code: "WRONG_PASSWORD" });
    issueSession(res, updated._id, updated.email, updated.sessionVersion);
    res.status(204).end();
  } catch (error) {
    console.error("Password change failed", error.code || "UPDATE_ERROR");
    res.status(500).json({ code: "UPDATE_FAILED" });
  }
}

module.exports = {
  changePassword,
  register,
  login,
  logout,
  refresh,
  getMe,
  updateProfile,
};
