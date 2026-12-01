
const {
  httpRequestsTotal,
  httpRequestDuration
} = require("../config/metrics");

function metricsMiddleware(req, res, next) {
  if (req.path === "/metrics") {
    return next();
  }

  const end = httpRequestDuration.startTimer();

  res.on("finish", () => {
    const route = req.route
      ? `${req.baseUrl}${req.route.path}`
      : "unmatched";

    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode)
    };

    httpRequestsTotal.inc(labels);

    end(labels);
  });

  next();
}

module.exports = metricsMiddleware;
