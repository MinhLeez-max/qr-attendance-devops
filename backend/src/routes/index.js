
const express = require("express");

const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");
const classRoutes = require("./class.routes");

const attendanceRoutes = require(
  "./attendance.routes"
);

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

router.use("/classes", classRoutes);

router.use("/attendance", attendanceRoutes);

module.exports = router;
