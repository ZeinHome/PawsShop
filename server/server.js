const path = require("node:path");

require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const mongoose = require("mongoose");
const app = require("./src/app");

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `Server running on port ${PORT}`,
      );
    });
  })
  .catch((err) => {
    console.error("MongoDB error:", err);
  });
