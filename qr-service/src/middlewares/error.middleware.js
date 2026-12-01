
const { ZodError } = require("zod");

const logger = require("../config/logger");

function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;

  let message = err.message || "Internal server error";

  if (err instanceof ZodError) {
    statusCode = 400;
    message = "Invalid request data";
  }

  if (statusCode >= 500) {
    logger.error({
      err,
      requestId: req.id
    }, "Request failed");

    message = "Internal server error";
  }

  return res.status(statusCode).json({
    success: false,
    message,
    requestId: req.id
  });
}

module.exports = errorMiddleware;
