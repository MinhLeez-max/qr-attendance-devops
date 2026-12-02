
process.env.NODE_ENV = "test";

process.env.PORT = "4001";

process.env.DATABASE_URL =
  "postgresql://test:test@127.0.0.1:1/qr_attendance_test";

process.env.JWT_SECRET =
  "test-only-jwt-secret-not-for-production";

process.env.JWT_EXPIRES_IN = "1h";

process.env.QR_SERVICE_URL =
  "http://127.0.0.1:1";

process.env.QR_INTERNAL_API_KEY =
  "test-only-internal-api-key-not-for-production";

process.env.LOG_LEVEL = "silent";

process.env.CORS_ORIGIN =
  "http://localhost:5173";

process.env.ALLOW_DEMO_SEED = "false";
