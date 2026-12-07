const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
const REFRESH_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;
const ISSUER = "pawsshop-admin-auth";
const ACCESS_AUDIENCE = "pawsshop-admin-access";
const REFRESH_AUDIENCE = "pawsshop-admin-refresh";

class AdminAuthConfigurationError extends Error {
  constructor() {
    super("Administrative authentication is not configured");
    this.name = "AdminAuthConfigurationError";
  }
}

function getSecrets() {
  const accessSecret = process.env.ADMIN_ACCESS_TOKEN_SECRET;
  const refreshSecret = process.env.ADMIN_REFRESH_TOKEN_SECRET;

  if (
    !accessSecret
    || !accessSecret.trim()
    || accessSecret.length < 32
    || !refreshSecret
    || !refreshSecret.trim()
    || refreshSecret.length < 32
    || accessSecret === refreshSecret
    || accessSecret === process.env.JWT_SECRET
    || accessSecret === process.env.JWT_REFRESH_SECRET
    || refreshSecret === process.env.JWT_SECRET
    || refreshSecret === process.env.JWT_REFRESH_SECRET
  ) {
    throw new AdminAuthConfigurationError();
  }

  return { accessSecret, refreshSecret };
}

function assertAdminTokenConfiguration() {
  getSecrets();
}

function createToken(payload, secret, audience, expiresInSeconds) {
  return jwt.sign(payload, secret, {
    algorithm: "HS256",
    issuer: ISSUER,
    audience,
    expiresIn: expiresInSeconds,
  });
}

function issueAdminTokens(adminId, sessionId) {
  const { accessSecret, refreshSecret } = getSecrets();
  const issuedAt = Math.floor(Date.now() / 1000);
  const subject = String(adminId);

  const accessToken = createToken(
    {
      sub: subject,
      sessionId,
      tokenType: "admin-access",
      jti: crypto.randomUUID(),
      iat: issuedAt,
    },
    accessSecret,
    ACCESS_AUDIENCE,
    ACCESS_TOKEN_TTL_SECONDS,
  );
  const refreshToken = createToken(
    {
      sub: subject,
      sessionId,
      tokenType: "admin-refresh",
      jti: crypto.randomUUID(),
      iat: issuedAt,
    },
    refreshSecret,
    REFRESH_AUDIENCE,
    REFRESH_TOKEN_TTL_SECONDS,
  );

  const refreshExpiresAt = new Date(
    (issuedAt + REFRESH_TOKEN_TTL_SECONDS) * 1000,
  );

  return {
    accessToken,
    refreshToken,
    accessExpiresAt: new Date(
      (issuedAt + ACCESS_TOKEN_TTL_SECONDS) * 1000,
    ),
    refreshExpiresAt,
  };
}

function verifyAdminToken(token, tokenType) {
  if (typeof token !== "string" || !token) {
    throw new jwt.JsonWebTokenError("Invalid token");
  }

  const { accessSecret, refreshSecret } = getSecrets();
  const isAccessToken = tokenType === "admin-access";
  const secret = isAccessToken ? accessSecret : refreshSecret;
  const audience = isAccessToken ? ACCESS_AUDIENCE : REFRESH_AUDIENCE;
  const decoded = jwt.verify(token, secret, {
    algorithms: ["HS256"],
    issuer: ISSUER,
    audience,
  });

  if (
    !decoded
    || typeof decoded !== "object"
    || decoded.tokenType !== tokenType
    || typeof decoded.sessionId !== "string"
    || !decoded.sessionId
    || typeof decoded.jti !== "string"
    || !decoded.jti
    || typeof decoded.exp !== "number"
    || typeof decoded.sub !== "string"
    || !mongoose.isValidObjectId(decoded.sub)
    || decoded.iss !== ISSUER
    || decoded.aud !== audience
  ) {
    throw new jwt.JsonWebTokenError("Invalid token claims");
  }

  return decoded;
}

function hashRefreshToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function adminDto(admin) {
  return {
    id: String(admin._id),
    login: admin.login,
    role: admin.role,
    isActive: admin.isActive,
  };
}

function adminCookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/admin",
    maxAge,
  };
}

function clearAdminCookies(res) {
  const { maxAge, ...options } = adminCookieOptions(0);
  res.clearCookie("adminAccessToken", options);
  res.clearCookie("adminRefreshToken", options);
}

module.exports = {
  ACCESS_TOKEN_TTL_SECONDS,
  AdminAuthConfigurationError,
  assertAdminTokenConfiguration,
  adminCookieOptions,
  adminDto,
  clearAdminCookies,
  hashRefreshToken,
  issueAdminTokens,
  REFRESH_TOKEN_TTL_SECONDS,
  verifyAdminToken,
};
