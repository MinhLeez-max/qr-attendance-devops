
const express = require("express");

const controller = require(
  "../controllers/class.controller"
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

router.get(
  "/",
  asyncHandler(controller.getClasses)
);

router.post(
  "/",
  authorize("ADMIN"),
  asyncHandler(controller.createClass)
);

router.get(
  "/:id",
  asyncHandler(controller.getClassById)
);

router.patch(
  "/:id",
  authorize("ADMIN"),
  asyncHandler(controller.updateClass)
);

router.get(
  "/:id/students",
  authorize("ADMIN", "LECTURER"),
  asyncHandler(controller.getClassStudents)
);

router.post(
  "/:id/students",
  authorize("ADMIN", "LECTURER"),
  asyncHandler(controller.addStudent)
);

router.delete(
  "/:id/students/:studentId",
  authorize("ADMIN", "LECTURER"),
  asyncHandler(controller.removeStudent)
);

module.exports = router;
