const bcrypt = require("bcryptjs");
const crypto = require("node:crypto");
const Admin = require("../models/Admin");
const AdminSession = require("../models/AdminSession");
const {
  AdminAuthConfigurationError,
  adminCookieOptions,
  adminDto,
  assertAdminTokenConfiguration,
  clearAdminCookies,
  hashRefreshToken,
  issueAdminTokens,
  verifyAdminToken,
} = require("../lib/adminTokens");

const INVALID_CREDENTIALS = "Неверный логин или пароль";
const INVALID_TOKEN = "Недействительная административная авторизация";
const CONFIGURATION_ERROR = "Административная авторизация не настроена";
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  crypto.randomBytes(32).toString("hex"),
  10,
);

function setAdminCookies(res, tokens) {
  res.cookie(
    "adminAccessToken",
    tokens.accessToken,
    adminCookieOptions(tokens.accessExpiresAt.getTime() - Date.now()),
  );
  res.cookie(
    "adminRefreshToken",
    tokens.refreshToken,
    adminCookieOptions(tokens.refreshExpiresAt.getTime() - Date.now()),
  );
}

function sendConfigurationError(res) {
  return res.status(503).json({ message: CONFIGURATION_ERROR });
}

async function login(req, res) {
  const { login: rawLogin, password } = req.body || {};

  if (typeof rawLogin !== "string" || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Логин и пароль обязательны" });
  }

  const login = rawLogin.trim().toLowerCase();

  if (!login) {
    return res.status(400).json({ message: "Логин и пароль обязательны" });
  }

  try {
    assertAdminTokenConfiguration();
  } catch (error) {
    if (error instanceof AdminAuthConfigurationError) {
      return sendConfigurationError(res);
    }

    console.error("Admin login token configuration error:", error);
    return res.status(500).json({ message: "Ошибка сервера" });
  }

  try {
    const admin = await Admin.findOne({ login }).select("+passwordHash");
    const passwordMatches = await bcrypt.compare(
      password,
      admin ? admin.passwordHash : DUMMY_PASSWORD_HASH,
    );

    if (!admin || !passwordMatches || !admin.isActive || admin.role !== "admin") {
      return res.status(401).json({ message: INVALID_CREDENTIALS });
    }

    const sessionId = crypto.randomUUID();
    const tokens = issueAdminTokens(admin._id, sessionId);
    const session = new AdminSession({
      adminId: admin._id,
      sessionId,
      refreshTokenHash: hashRefreshToken(tokens.refreshToken),
      expiresAt: tokens.refreshExpiresAt,
    });

    await session.save();
    setAdminCookies(res, tokens);

    return res.status(200).json({
      message: "Вход выполнен успешно",
      admin: adminDto(admin),
    });
  } catch (error) {
    if (error instanceof AdminAuthConfigurationError) {
      return sendConfigurationError(res);
    }

    console.error("Admin login error:", error);
    return res.status(500).json({ message: "Ошибка сервера" });
  }
}

async function refresh(req, res) {
  const refreshToken = req.cookies && req.cookies.adminRefreshToken;

  if (!refreshToken) {
    return res.status(401).json({ message: INVALID_TOKEN });
  }

  let decoded;
  try {
    decoded = verifyAdminToken(refreshToken, "admin-refresh");
  } catch (error) {
    if (error instanceof AdminAuthConfigurationError) {
      return sendConfigurationError(res);
    }

    return res.status(401).json({ message: INVALID_TOKEN });
  }

  try {
    const admin = await Admin.findById(decoded.sub);

    if (!admin || !admin.isActive || admin.role !== "admin") {
      return res.status(401).json({ message: INVALID_TOKEN });
    }

    const tokens = issueAdminTokens(decoded.sub, decoded.sessionId);
    const now = new Date();
    const rotatedSession = await AdminSession.findOneAndUpdate(
      {
        adminId: decoded.sub,
        sessionId: decoded.sessionId,
        refreshTokenHash: hashRefreshToken(refreshToken),
        revokedAt: null,
        expiresAt: { $gt: now },
      },
      {
        $set: {
          refreshTokenHash: hashRefreshToken(tokens.refreshToken),
          expiresAt: tokens.refreshExpiresAt,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!rotatedSession) {
      // The old hash can indicate replay or a concurrent loser; never revoke the winner here.
      return res.status(401).json({ message: INVALID_TOKEN });
    }

    setAdminCookies(res, tokens);
    return res.status(200).json({ message: "Токен обновлён" });
  } catch (error) {
    if (error instanceof AdminAuthConfigurationError) {
      return sendConfigurationError(res);
    }

    console.error("Admin refresh error:", error);
    return res.status(500).json({ message: "Ошибка сервера" });
  }
}

async function logout(req, res) {
  const candidates = [
    [req.cookies && req.cookies.adminAccessToken, "admin-access"],
    [req.cookies && req.cookies.adminRefreshToken, "admin-refresh"],
  ];
  let decoded;
  let configurationError;

  for (const [token, tokenType] of candidates) {
    if (!token) {
      continue;
    }

    try {
      decoded = verifyAdminToken(token, tokenType);
      break;
    } catch (error) {
      if (error instanceof AdminAuthConfigurationError) {
        configurationError = error;
        break;
      }
    }
  }

  if (!decoded) {
    clearAdminCookies(res);

    if (configurationError) {
      return sendConfigurationError(res);
    }

    return res.status(401).json({ message: INVALID_TOKEN });
  }

  try {
    const revokedSession = await AdminSession.findOneAndUpdate(
      {
        adminId: decoded.sub,
        sessionId: decoded.sessionId,
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { $set: { revokedAt: new Date() } },
      { returnDocument: "after" },
    );

    if (revokedSession) {
      clearAdminCookies(res);
      return res.status(200).json({ message: "Выход выполнен успешно" });
    }

    const existingSession = await AdminSession.findOne({
      adminId: decoded.sub,
      sessionId: decoded.sessionId,
    });

    clearAdminCookies(res);

    if (existingSession && existingSession.revokedAt) {
      return res.status(200).json({ message: "Выход выполнен успешно" });
    }

    return res.status(401).json({ message: INVALID_TOKEN });
  } catch (error) {
    clearAdminCookies(res);
    console.error("Admin logout error:", error);
    return res.status(500).json({ message: "Ошибка сервера" });
  }
}

function me(req, res) {
  return res.status(200).json({ admin: req.admin });
}

module.exports = {
  login,
  logout,
  me,
  refresh,
};
