const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const { productionOrigins } = require("./config/production");

const productRoutes = require("./routes/product.routes");
const categoryRoutes = require("./routes/category.routes");
const authRoutes = require("./routes/auth.routes");
const cartRoutes = require("./routes/cart.routes");
const orderRoutes = require("./routes/order.routes");
const statsRoutes = require("./routes/stats.routes");
const wishlistRoutes = require("./routes/wishlist.routes");
const adminAuthRoutes = require("./routes/adminAuth.routes");
const adminProductRoutes = require("./routes/adminProduct.routes");
const adminCategoryRoutes = require("./routes/adminCategory.routes");

const app = express();

const production = process.env.NODE_ENV === "production";
const origins = production ? productionOrigins(process.env) : [
  "http://localhost:3000", "http://localhost:3001",
  "http://192.168.0.122:3000", "http://192.168.0.122:3001",
];
app.disable("x-powered-by");
if (production && process.env.RENDER) app.set("trust proxy", 1);
app.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  const origin = req.get("Origin");
  if (production && origin && (!origins.includes(origin) ||
      (/^\/api\/admin(?:\/|$)/i.test(req.path) && origin !== process.env.ADMIN_ORIGIN))) {
    return res.status(403).json({ message: "Origin not allowed" });
  }
  next();
});
app.use(cors({ origin: origins, credentials: true }));
app.get("/api/health", (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "unavailable" });
});

// Compressed product photos are data URLs inside JSON.
app.use("/api/admin/products", express.json({ limit: "4mb" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ limit: "1mb", extended: true }));
app.use(cookieParser());

app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/admin", statsRoutes);
app.use("/api/wishlist", wishlistRoutes);

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status === 500) console.error("API request failed:", error.name);
  const message = status === 413 ? "Request too large" :
    status === 500 ? "Server error" : "Invalid request";
  res.status(status).json({ message });
});

module.exports = app;
