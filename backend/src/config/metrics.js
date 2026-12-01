
const client = require("prom-client");

const register = new client.Registry();

register.setDefaultLabels({
  service: "attendance-api"
});

client.collectDefaultMetrics({
  register,
  prefix: "attendance_"
});

const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: [
    "method",
    "route",
    "status_code"
  ],
  registers: [register]
});

const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: [
    "method",
    "route",
    "status_code"
  ],
  buckets: [
    0.005,
    0.01,
    0.025,
    0.05,
    0.1,
    0.25,
    0.5,
    1,
    2.5,
    5,
    10
  ],
  registers: [register]
});

const httpRequestsInProgress = new client.Gauge({
  name: "http_requests_in_progress",
  help: "Number of HTTP requests in progress",
  registers: [register]
});

module.exports = {
  register,
  httpRequestsTotal,
  httpRequestDuration,
  httpRequestsInProgress
};
