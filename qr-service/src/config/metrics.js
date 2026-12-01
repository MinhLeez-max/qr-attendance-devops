
const client = require("prom-client");

const register = new client.Registry();

register.setDefaultLabels({
  service: "qr-service"
});

client.collectDefaultMetrics({
  register
});

const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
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
    5
  ],
  registers: [register]
});

const qrGeneratedTotal = new client.Counter({
  name: "qr_generated_total",
  help: "Total generated QR codes",
  registers: [register]
});

const qrVerificationTotal = new client.Counter({
  name: "qr_verification_total",
  help: "Total QR verification attempts",
  labelNames: ["result"],
  registers: [register]
});

module.exports = {
  register,
  httpRequestsTotal,
  httpRequestDuration,
  qrGeneratedTotal,
  qrVerificationTotal
};
