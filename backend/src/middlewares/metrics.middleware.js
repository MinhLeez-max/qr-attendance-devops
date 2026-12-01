
const {
  httpRequestsTotal,
  httpRequestDuration,
  httpRequestsInProgress
} = require("../config/metrics");

function metricsMiddleware(req, res, next) {
  const excludedPaths = [
    "/health",
    "/health/live",
    "/health/ready",
    "/metrics"
  ];

  if (excludedPaths.includes(req.path)) {
    return next();
  }

  const startTime = process.hrtime.bigint();

  httpRequestsInProgress.inc();

  let completed = false;

  function recordMetrics(aborted = false) {
    if (completed) {
      return;
    }

    completed = true;

    const duration =
      Number(process.hrtime.bigint() - startTime) / 1e9;

    const route = req.route
      ? `${req.baseUrl}${req.route.path}`
      : "unmatched";

    const labels = {
      method: req.method,
      route,
      status_code: String(
        aborted ? 499 : res.statusCode
      )
    };

    httpRequestsTotal.inc(labels);

    httpRequestDuration.observe(
      labels,
      duration
    );

    httpRequestsInProgress.dec();
  }

  res.once("finish", () => {
    recordMetrics();
  });

  res.once("close", () => {
    recordMetrics(!res.writableFinished);
  });

  next();
}

module.exports = metricsMiddleware;
