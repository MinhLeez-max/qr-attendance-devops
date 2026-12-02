
jest.mock(
  "../../src/services/auth.service",
  () => ({
    login: jest.fn(),
    getProfile: jest.fn()
  })
);

const request = require("supertest");

const app = require("../../src/app");

const authService = require(
  "../../src/services/auth.service"
);

const AppError = require(
  "../../src/utils/AppError"
);

describe("Authentication API", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  test("POST /api/auth/login should return 200", async () => {
    authService.login.mockResolvedValue({
      accessToken: "mock-access-token",

      tokenType: "Bearer",

      user: {
        id: 1,
        fullName: "System Administrator",
        email: "admin@example.com",
        role: "ADMIN"
      }
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@example.com",
        password: "Attendance@123"
      });

    expect(response.status).toBe(200);

    expect(response.body.success).toBe(true);

    expect(
      response.body.data.accessToken
    ).toBe("mock-access-token");
  });

  test("should reject invalid email format", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "invalid-email",
        password: "Attendance@123"
      });

    expect(response.status).toBe(400);

    expect(
      authService.login
    ).not.toHaveBeenCalled();
  });

  test("should reject missing password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@example.com"
      });

    expect(response.status).toBe(400);
  });

  test("should reject incorrect credentials", async () => {
    authService.login.mockRejectedValue(
      new AppError(
        "Invalid email or password",
        401
      )
    );

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@example.com",
        password: "wrong-password"
      });

    expect(response.status).toBe(401);

    expect(response.body.success).toBe(false);
  });

  test("GET /api/auth/me should require JWT", async () => {
    const response = await request(app)
      .get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  test("should reject invalid JWT", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set(
        "Authorization",
        "Bearer invalid-token"
      );

    expect(response.status).toBe(401);
  });
});
