
jest.mock("../../src/config/prisma", () => ({
  $queryRaw: jest.fn()
}));

const request = require("supertest");

const prisma = require(
  "../../src/config/prisma"
);

const app = require("../../src/app");

describe("System API", () => {
  beforeEach(() => {
    prisma.$queryRaw.mockReset();

    prisma.$queryRaw.mockResolvedValue([
      {
        result: 1
      }
    ]);
  });

  test("GET / should return 200", async () => {
    const response = await request(app)
      .get("/");

    expect(response.status).toBe(200);
  });

  test("GET /health should return 200", async () => {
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

  test("readiness should fail when database is unavailable", async () => {
    prisma.$queryRaw.mockRejectedValue(
      new Error("Database unavailable")
    );

    const response = await request(app)
      .get("/health/ready");

    expect(response.status).toBe(503);
  });

  test("liveness should not depend on database", async () => {
    prisma.$queryRaw.mockRejectedValue(
      new Error("Database unavailable")
    );

    const response = await request(app)
      .get("/health/live");

    expect(response.status).toBe(200);

    expect(
      prisma.$queryRaw
    ).not.toHaveBeenCalled();
  });

  test("GET /metrics should return Prometheus metrics", async () => {
    const response = await request(app)
      .get("/metrics");

    expect(response.status).toBe(200);

    expect(response.text).toContain(
      "http_requests_total"
    );
  });

  test("unknown route should return 404", async () => {
    const response = await request(app)
      .get("/unknown-route");

    expect(response.status).toBe(404);
  });
});
