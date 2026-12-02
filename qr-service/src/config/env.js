
require("dotenv").config({ quiet: true });

const { z } = require("zod");

const schema = z.object({
  NODE_ENV: z.enum([
    "development",
    "test",
    "production"
  ]).default("development"),

  PORT: z.coerce.number()
    .int()
    .min(1)
    .max(65535)
    .default(3001),

  LOG_LEVEL: z.enum([
    "fatal",
    "error",
    "warn",
    "info",
    "debug",
    "trace",
    "silent"
  ]).default("info"),

  QR_TOKEN_SECRET: z.string().min(32),

  QR_EXPIRATION_SECONDS: z.coerce.number()
    .int()
    .min(10)
    .max(300)
    .default(60),

  INTERNAL_API_KEY: z.string().min(32)
});

const result = schema.safeParse(process.env);

if (!result.success) {
  console.error(
    "Invalid environment configuration",
    result.error.flatten().fieldErrors
  );

  process.exit(1);
}

module.exports = result.data;
