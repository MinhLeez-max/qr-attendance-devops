
const express = require("express");

const controller = require(
  "../controllers/qr.controller"
);

const internalAuth = require(
  "../middlewares/internalAuth.middleware"
);

const router = express.Router();

router.use(internalAuth);

router.post(
  "/generate",
  controller.generateQR
);

router.post(
  "/verify",
  controller.verifyQR
);

module.exports = router;
