
const request = require("supertest");

const app = require("../../src/app");

describe("QR Service - System API", () => {
  test("GET / should return 200", async () => {
    const response = await request(app)
      .get("/");

    expect(response.status).toBe(200);
  });

  test("GET /health should return UP", async () => {
    const response = await request(app)
      .get("/health");

    expect(response.status).toBe(200);

    expect(response.body.status).toBe("UP");
  });

  test("GET /health/live should return 200", async () => {
    const response = await request(app)
      .get("/health/live");

    expect(response.status).toBe(200);
  });

  test("GET /health/ready should return 200", async () => {
    const response = await request(app)
      .get("/health/ready");

    expect(response.status).toBe(200);
  });

  test("GET /metrics should return Prometheus metrics", async () => {
    const response = await request(app)
      .get("/metrics");

    expect(response.status).toBe(200);

    expect(response.text).toContain(
      "http_requests_total"
    );

    expect(response.text).toContain(
      "http_request_duration_seconds"
    );

    expect(response.text).toContain(
      "qr_generated_total"
    );

    expect(response.text).toContain(
      "qr_verification_total"
    );
  });

  test("should record QR generation metrics", async () => {
    const getGeneratedCount = (text) => {
      return text
        .split("\n")
        .filter((line) =>
          /^qr_generated_total(?:\{| )/.test(line)
        )
        .reduce((total, line) => {
          const value = Number(
            line.trim().split(/\s+/).pop()
          );

          return total + value;
        }, 0);
    };

    const before = await request(app)
      .get("/metrics");

    const beforeCount = getGeneratedCount(
      before.text
    );

    const generated = await request(app)
      .post("/api/qr/generate")
      .set(
        "x-internal-api-key",
        process.env.INTERNAL_API_KEY
      )
      .send({
        sessionId: 1,
        classId: 2
      });

    expect(generated.body.success).toBe(true);

    const after = await request(app)
      .get("/metrics");

    const afterCount = getGeneratedCount(
      after.text
    );

    expect(afterCount).toBe(beforeCount + 1);
  });

  test("unknown route should return 404", async () => {
    const response = await request(app)
      .get("/unknown-route");

    expect(response.status).toBe(404);
  });
});
