
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const pinoHttp = require("pino-http");
const { randomUUID } = require("node:crypto");

const env = require("./config/env");
const prisma = require("./config/prisma");
const logger = require("./config/logger");
const { register } = require("./config/metrics");

const metricsMiddleware = require(
  "./middlewares/metrics.middleware"
);

const errorMiddleware = require(
  "./middlewares/error.middleware"
);

const apiRoutes = require("./routes");

const AppError = require("./utils/AppError");
const asyncHandler = require("./utils/asyncHandler");

const app = express();

app.disable("x-powered-by");

// ==================== SECURITY ====================

app.use(helmet());

app.use(cors({
  origin: env.CORS_ORIGIN
}));

// ==================== LOGGING ====================

app.use(pinoHttp({
  logger,

  genReqId(req, res) {
    const id = randomUUID();

    res.setHeader("X-Request-Id", id);

    return id;
  },

  serializers: {
    req(req) {
      return {
        id: req.id,
        method: req.method
      };
    },

    res(res) {
      return {
        statusCode: res.statusCode
      };
    }
  },

  autoLogging: {
    ignore(req) {
      return [
        "/health",
        "/health/live",
        "/health/ready",
        "/metrics"
      ].includes(req.url);
    }
  },

  customLogLevel(req, res, err) {
    if (err || res.statusCode >= 500) {
      return "error";
    }

    if (res.statusCode >= 400) {
      return "warn";
    }

    return "info";
  }
}));

// ==================== METRICS ====================

app.use(metricsMiddleware);

// ==================== BODY PARSER ====================

app.use(express.json({
  limit: "1mb"
}));

app.use(express.urlencoded({
  extended: false,
  limit: "1mb"
}));

// ==================== ROOT ====================

app.get("/", (req, res) => {
  res.json({
    success: true,
    service: "attendance-api",
    message: "QR Attendance Backend is running"
  });
});

// ==================== LIVENESS ====================

app.get("/health/live", (req, res) => {
  res.status(200).json({
    status: "UP",
    service: "attendance-api",
    timestamp: new Date().toISOString()
  });
});

// ==================== READINESS ====================

async function readinessHandler(req, res) {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      status: "UP",
      service: "attendance-api",
      database: "UP",
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  } catch {
    logger.warn("Database readiness check failed");

    return res.status(503).json({
      status: "DOWN",
      service: "attendance-api",
      database: "DOWN",
      timestamp: new Date().toISOString()
    });
  }
}

app.get("/health", readinessHandler);

app.get("/health/ready", readinessHandler);

// ==================== PROMETHEUS ====================

if (process.env.METRICS_ENABLED !== "false") {
  app.get("/metrics", asyncHandler(async (req, res) => {
    res.setHeader("Content-Type", register.contentType);
    res.send(await register.metrics());
  }));
}

// ==================== API ROUTES ====================

app.use("/api", apiRoutes);

// ==================== NOT FOUND ====================

app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});

// ==================== ERROR HANDLER ====================

app.use(errorMiddleware);

module.exports = app;
