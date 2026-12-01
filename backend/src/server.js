
const env = require("./config/env");
const app = require("./app");
const prisma = require("./config/prisma");
const logger = require("./config/logger");

let server;
let shuttingDown = false;

async function startServer() {
  try {
    await prisma.$connect();

    logger.info("PostgreSQL connected successfully");

    server = app.listen(
      env.PORT,
      "0.0.0.0",
      () => {
        logger.info({
          port: env.PORT,
          environment: env.NODE_ENV
        }, "QR Attendance Backend started");
      }
    );

    server.on("error", (error) => {
      logger.error({
        errorCode: error.code
      }, "HTTP server failed");

      shutdown("SERVER_ERROR", 1);
    });

  } catch (error) {
    logger.fatal({
      errorName: error.name,
      errorCode: error.code
    }, "Failed to start server");

    await prisma.$disconnect();

    process.exit(1);
  }
}

async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  logger.info({
    signal
  }, "Graceful shutdown started");

  const timeout = setTimeout(() => {
    logger.error("Graceful shutdown timed out");
    process.exit(1);
  }, 10000);

  timeout.unref();

  try {
    if (server && server.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    await prisma.$disconnect();

    clearTimeout(timeout);

    logger.info("Server stopped successfully");

    process.exit(exitCode);

  } catch {
    logger.error("Graceful shutdown failed");

    process.exit(1);
  }
}

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

startServer();
