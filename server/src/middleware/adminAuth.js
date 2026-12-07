const Admin = require("../models/Admin");
const AdminSession = require("../models/AdminSession");
const {
  AdminAuthConfigurationError,
  adminDto,
  verifyAdminToken,
} = require("../lib/adminTokens");

module.exports = async function adminAuth(req, res, next) {
  const token = req.cookies && req.cookies.adminAccessToken;

  if (!token) {
    return res.status(401).json({ message: "Требуется административная авторизация" });
  }

  let decoded;
  try {
    decoded = verifyAdminToken(token, "admin-access");
  } catch (error) {
    if (error instanceof AdminAuthConfigurationError) {
      return res.status(503).json({ message: "Административная авторизация не настроена" });
    }

    return res.status(401).json({ message: "Недействительная административная авторизация" });
  }

  try {
    const admin = await Admin.findById(decoded.sub);

    if (!admin || !admin.isActive || admin.role !== "admin") {
      return res.status(401).json({ message: "Недействительная административная авторизация" });
    }

    const session = await AdminSession.findOne({
      adminId: admin._id,
      sessionId: decoded.sessionId,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({ message: "Недействительная административная авторизация" });
    }

    req.admin = adminDto(admin);
    req.adminSessionId = session.sessionId;
    return next();
  } catch (error) {
    console.error("Admin authorization error:", error);
    return res.status(500).json({ message: "Ошибка сервера" });
  }
};
