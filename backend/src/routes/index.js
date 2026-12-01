
const express = require("express");

const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "QR Attendance API",
    version: "1.0.0"
  });
});

router.use("/auth", authRoutes);

router.use("/users", userRoutes);

module.exports = router;
