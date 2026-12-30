const path = require("node:path");

require("dotenv").config({ path: path.resolve(__dirname, ".env"), quiet: true });

if (process.env.NODE_ENV === "production") {
  require("./src/config/production").validateProduction(process.env);
}

const mongoose = require("mongoose");
const app = require("./src/app");
const { startOrderNotifications } = require("./src/lib/telegram/orderNotifications");

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 15000 })
  .then(() => {
    console.log("MongoDB connected");

    app.listen(PORT, "0.0.0.0", () => {
      startOrderNotifications();
      console.log(
        `Server running on port ${PORT}`,
      );
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.name, err.code || "");
    process.exitCode = 1;
  });
