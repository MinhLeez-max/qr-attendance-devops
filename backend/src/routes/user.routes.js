
const express = require("express");

const userController = require(
  "../controllers/user.controller"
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

router.use(authorize("ADMIN"));

router.get(
  "/",
  asyncHandler(userController.getUsers)
);

router.get(
  "/students",
  asyncHandler(userController.getStudents)
);

router.get(
  "/lecturers",
  asyncHandler(userController.getLecturers)
);

module.exports = router;
