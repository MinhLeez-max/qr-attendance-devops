
const pino = require("pino");
const env = require("./env");

const logger = pino({
  level: env.LOG_LEVEL,

  base: {
    service: "attendance-api",
    environment: env.NODE_ENV
  },

  timestamp: pino.stdTimeFunctions.isoTime,

  formatters: {
    level(label) {
      return {
        level: label
      };
    }
  },

  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers.set-cookie",
      "password",
      "passwordHash",
      "token",
      "accessToken",
      "refreshToken"
    ],
    censor: "[REDACTED]"
  }
});

module.exports = logger;
