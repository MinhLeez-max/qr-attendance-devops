
const express = require("express");
const helmet = require("helmet");
const pinoHttp = require("pino-http");

const { randomUUID } = require("crypto");

const logger = require("./config/logger");

const {
  register
} = require("./config/metrics");

const metricsMiddleware = require(
  "./middlewares/metrics.middleware"
);

const errorMiddleware = require(
  "./middlewares/error.middleware"
);

const qrRoutes = require("./routes/qr.routes");

const AppError = require("./utils/AppError");

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(pinoHttp({
  logger,

  genReqId(req, res) {
    const id = randomUUID();

    res.setHeader("X-Request-Id", id);

    return id;
  }
}));

app.use(metricsMiddleware);

app.use(express.json({
  limit: "32kb"
}));

// ==================== SYSTEM ====================

app.get("/", (req, res) => {
  res.json({
    service: "qr-service",
    version: "1.0.0",
    status: "running"
  });
});

app.get(
  [
    "/health",
    "/health/live",
    "/health/ready"
  ],

  (req, res) => {
    res.json({
      status: "UP",
      service: "qr-service",
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  }
);

if (process.env.METRICS_ENABLED !== "false") {
  app.get("/metrics", async (req, res, next) => {
    try {
      res.setHeader("Content-Type", register.contentType);
      res.end(await register.metrics());
    } catch (error) {
      next(error);
    }
  });
}

// ==================== QR API ====================

app.use("/api/qr", qrRoutes);

// ==================== ERROR HANDLING ====================

app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});

app.use(errorMiddleware);

module.exports = app;
