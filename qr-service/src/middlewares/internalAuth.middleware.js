
const crypto = require("crypto");

const env = require("../config/env");
const AppError = require("../utils/AppError");

function internalAuth(req, res, next) {
  const providedKey = req.get("x-internal-api-key");

  if (!providedKey) {
    return next(
      new AppError("Internal API key required", 401)
    );
  }

  const actual = Buffer.from(providedKey);
  const expected = Buffer.from(env.INTERNAL_API_KEY);

  const valid =
    actual.length === expected.length &&
    crypto.timingSafeEqual(actual, expected);

  if (!valid) {
    return next(
      new AppError("Invalid internal API key", 401)
    );
  }

  next();
}

module.exports = internalAuth;
