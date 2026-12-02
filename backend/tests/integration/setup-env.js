
process.env.NODE_ENV = "test";

process.env.PORT = "4001";

process.env.DATABASE_URL =
  "postgresql://attendance_test:attendance_test_password@127.0.0.1:5434/qr_attendance_test?schema=public";

process.env.JWT_SECRET =
  "integration-test-jwt-secret-not-production";

process.env.JWT_EXPIRES_IN = "1h";

process.env.QR_SERVICE_URL =
  "http://127.0.0.1:1";

process.env.QR_INTERNAL_API_KEY =
  "integration-test-internal-api-key-not-production";

process.env.LOG_LEVEL = "silent";

process.env.CORS_ORIGIN =
  "http://localhost:5173";

process.env.ALLOW_DEMO_SEED = "false";
