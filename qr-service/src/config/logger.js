
const pino = require("pino");
const env = require("./env");

const logger = pino({
  level: env.LOG_LEVEL,

  base: {
    service: "qr-service",
    environment: env.NODE_ENV
  },

  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.x-internal-api-key",
      "req.body.token",
      "token",
      "qrToken"
    ],
    censor: "[REDACTED]"
  },

  timestamp: pino.stdTimeFunctions.isoTime
});

module.exports = logger;
