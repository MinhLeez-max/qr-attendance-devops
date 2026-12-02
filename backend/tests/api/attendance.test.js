
jest.mock("../../src/config/prisma", () => ({
  user: {
    findUnique: jest.fn()
  }
}));

jest.mock(
  "../../src/services/attendance.service",
  () => ({
    checkIn: jest.fn()
  })
);

const request = require("supertest");

const app = require("../../src/app");

const prisma = require(
  "../../src/config/prisma"
);

const attendanceService = require(
  "../../src/services/attendance.service"
);

const {
  generateAccessToken
} = require("../../src/utils/jwt");

const AppError = require(
  "../../src/utils/AppError"
);

describe("Attendance API", () => {
  const student = {
    id: 3,
    fullName: "Nguyen Van A",
    role: "STUDENT"
  };

  let token;

  beforeEach(() => {
    jest.resetAllMocks();

    token = generateAccessToken(student);

    prisma.user.findUnique
      .mockResolvedValue(student);
  });

  test("should reject unauthenticated check-in", async () => {
    const response = await request(app)
      .post("/api/attendance/check-in")
      .send({
        token: "mock-qr-token"
      });

    expect(response.status).toBe(401);
  });

  test("should allow student check-in", async () => {
    attendanceService.checkIn
      .mockResolvedValue({
        id: 1,
        sessionId: 1,
        studentId: 3,
        checkedAt: new Date()
      });

    const response = await request(app)
      .post("/api/attendance/check-in")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        token: "mock-qr-token"
      });

    expect(response.status).toBe(201);

    expect(response.body.success).toBe(true);

    expect(
      response.body.data.studentId
    ).toBe(3);
  });

  test("should reject missing QR token", async () => {
    const response = await request(app)
      .post("/api/attendance/check-in")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({});

    expect(response.status).toBe(400);

    expect(
      attendanceService.checkIn
    ).not.toHaveBeenCalled();
  });

  test("should reject lecturer check-in", async () => {
    const lecturer = {
      id: 2,
      role: "LECTURER"
    };

    prisma.user.findUnique
      .mockResolvedValue(lecturer);

    const lecturerToken =
      generateAccessToken(lecturer);

    const response = await request(app)
      .post("/api/attendance/check-in")
      .set(
        "Authorization",
        `Bearer ${lecturerToken}`
      )
      .send({
        token: "mock-qr-token"
      });

    expect(response.status).toBe(403);

    expect(
      attendanceService.checkIn
    ).not.toHaveBeenCalled();
  });

  test("should return 409 for duplicate attendance", async () => {
    attendanceService.checkIn
      .mockRejectedValue(
        new AppError(
          "You have already checked in",
          409
        )
      );

    const response = await request(app)
      .post("/api/attendance/check-in")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        token: "mock-qr-token"
      });

    expect(response.status).toBe(409);
  });

  test("should return 503 when QR service is unavailable", async () => {
    attendanceService.checkIn
      .mockRejectedValue(
        new AppError(
          "QR Service is unavailable",
          503
        )
      );

    const response = await request(app)
      .post("/api/attendance/check-in")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        token: "mock-qr-token"
      });

    expect(response.status).toBe(503);
  });
});
