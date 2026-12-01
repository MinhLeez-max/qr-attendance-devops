
const app = require("./app");

const env = require("./config/env");
const logger = require("./config/logger");

const server = app.listen(
  env.PORT,
  "0.0.0.0",

  () => {
    logger.info({
      port: env.PORT
    }, "QR Service started");
  }
);

function shutdown(signal) {
  logger.info({
    signal
  }, "Graceful shutdown started");

  const timeout = setTimeout(() => {
    process.exit(1);
  }, 10000);

  timeout.unref();

  server.close((error) => {
    clearTimeout(timeout);

    process.exit(error ? 1 : 0);
  });
}

process.once("SIGTERM", () => {
  shutdown("SIGTERM");
});

process.once("SIGINT", () => {
  shutdown("SIGINT");
});
