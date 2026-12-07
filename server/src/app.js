const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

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

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://192.168.0.122:3000",
      "http://192.168.0.122:3001",
    ],
    credentials: true,
  }),
);

app.use(express.json({ limit: "100mb" }));
app.use(
  express.urlencoded({
    limit: "100mb",
    extended: true,
  }),
);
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

module.exports = app;
