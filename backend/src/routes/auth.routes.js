
const express = require("express");

const authController = require(
  "../controllers/auth.controller"
);

const authenticate = require(
  "../middlewares/auth.middleware"
);

const {
  loginLimiter
} = require(
  "../middlewares/rateLimit.middleware"
);

const asyncHandler = require(
  "../utils/asyncHandler"
);

const router = express.Router();

router.post(
  "/login",
  loginLimiter,
  asyncHandler(authController.login)
);

router.get(
  "/me",
  authenticate,
  asyncHandler(authController.getMe)
);

module.exports = router;
