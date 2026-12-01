
const logger = require("../config/logger");
const { ZodError } = require("zod");

function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;

  let message = err.isOperational
    ? err.message
    : "Internal server error";

  if (err instanceof ZodError) {
    statusCode = 400;
    message = "Invalid request data";
  }

  if (err.code === "P2002") {
    statusCode = 409;
    message = "Data already exists";
  }

  if (err.code === "P2025") {
    statusCode = 404;
    message = "Resource not found";
  }
if (err.code === "P2034") {
  statusCode = 409;
  message = "Concurrent operation conflict. Please try again";
}

if (err.code === "P2003") {
  statusCode = 409;
  message = "Related data constraint violation";
}
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON body";
  }

  if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body too large";
  }

  const requestLogger = req.log || logger;

  if (statusCode >= 500) {
    requestLogger.error({
      errorName: err.name,
      errorCode: err.code,
      statusCode
    }, "Request failed");
  } else {
    requestLogger.warn({
      statusCode,
      message
    }, "Request rejected");
  }

  return res.status(statusCode).json({
    success: false,
    message
  });
}

module.exports = errorMiddleware;
