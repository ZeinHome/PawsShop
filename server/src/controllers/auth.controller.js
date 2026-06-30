const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Cart = require("../models/Cart");

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "your-refresh-secret-key";

// Генерация токенов
const generateTokens = (userId, email) => {
  const accessToken = jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: "15m" }
  );

  const refreshToken = jwt.sign(
    { userId, email },
    JWT_REFRESH_SECRET,
    { expiresIn: "30d" }
  );

  return { accessToken, refreshToken };
};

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

    // Генерация токенов
    const { accessToken, refreshToken } = generateTokens(user._id, user.email);

    // Установка cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000, // 15 минут
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 дней
    });

    res.status(201).json({
      message: "Регистрация успешна",
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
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
    if (!email || !password) {
      return res.status(400).json({ message: "Email и пароль обязательны" });
    }

    // Поиск пользователя
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Неверный email или пароль" });
    }

    // Проверка пароля
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Неверный email или пароль" });
    }

    // Обновление lastLogin
    user.lastLogin = new Date();
    await user.save();

    // Получаем корзину пользователя
    let cart = await Cart.findOne({ userId: user._id });
    const cartItems = cart ? cart.items : [];

    // Генерация токенов
    const { accessToken, refreshToken } = generateTokens(user._id, user.email);

    // Установка cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({
      message: "Вход выполнен успешно",
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      cart: cartItems,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

// Выход
const logout = (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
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

    // Генерация новых токенов
    const tokens = generateTokens(decoded.userId, decoded.email);

    // Установка новых cookies
    res.cookie("accessToken", tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({ message: "Токен обновлён" });
  } catch (error) {
    console.error("Refresh token error:", error);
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
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        defaultDeliveryMethod: user.defaultDeliveryMethod,
        defaultCity: user.defaultCity,
        defaultAddress: user.defaultAddress,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

module.exports = {
  register,
  login,
  logout,
  refresh,
  getMe,
  updateProfile,
};
