require("dotenv").config({ quiet: true });

const { z } = require("zod");

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  PORT: z.coerce.number()
    .int()
    .min(1)
    .max(65535)
    .default(4000),

  DATABASE_URL: z.string().min(1),

  JWT_SECRET: z.string().min(24),

  JWT_EXPIRES_IN: z.string().default("1d"),

  QR_SERVICE_URL: z.string()
    .url()
    .default("http://localhost:3001"),

  QR_INTERNAL_API_KEY: z.string().min(32),

  LOG_LEVEL: z.enum([
    "fatal",
    "error",
    "warn",
    "info",
    "debug",
    "trace",
    "silent"
  ]).default("info"),

  CORS_ORIGIN: z.string()
    .default("http://localhost:5173")
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    JSON.stringify({
      level: "error",
      message: "Invalid environment configuration",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    })
  );

  process.exit(1);
}

module.exports = result.data;