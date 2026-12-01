
const express = require("express");

const controller = require(
  "../controllers/attendance.controller"
);

const authenticate = require(
  "../middlewares/auth.middleware"
);

const authorize = require(
  "../middlewares/role.middleware"
);

const asyncHandler = require(
  "../utils/asyncHandler"
);

const router = express.Router();

router.use(authenticate);

// ==================== SESSION MANAGEMENT ====================

router.post(
  "/sessions",
  authorize("ADMIN", "LECTURER"),
  asyncHandler(controller.createSession)
);

router.get(
  "/sessions",
  asyncHandler(controller.getSessions)
);

router.get(
  "/sessions/:id",
  asyncHandler(controller.getSessionById)
);

router.patch(
  "/sessions/:id/close",
  authorize("ADMIN", "LECTURER"),
  asyncHandler(controller.closeSession)
);

router.get(
  "/sessions/:id/records",
  authorize("ADMIN", "LECTURER"),
  asyncHandler(controller.getSessionRecords)
);

// ==================== STUDENT HISTORY ====================

router.get(
  "/history",
  authorize("STUDENT"),
  asyncHandler(controller.getHistory)
);

router.post(
  "/sessions/:id/qr",
  authorize("ADMIN", "LECTURER"),
  asyncHandler(controller.generateSessionQR)
);

router.post(
  "/check-in",
  authorize("STUDENT"),
  asyncHandler(controller.checkIn)
);

module.exports = router;
