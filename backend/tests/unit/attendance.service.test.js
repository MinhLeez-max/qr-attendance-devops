
jest.mock("../../src/config/prisma", () => ({
  attendanceSession: {
    findUnique: jest.fn()
  },

  enrollment: {
    findUnique: jest.fn()
  },

  attendanceRecord: {
    findFirst: jest.fn(),
    create: jest.fn()
  },

  $transaction: jest.fn()
}));

jest.mock(
  "../../src/services/qrClient.service",
  () => ({
    generateQR: jest.fn(),
    verifyQR: jest.fn()
  })
);

const prisma = require(
  "../../src/config/prisma"
);

const qrClient = require(
  "../../src/services/qrClient.service"
);

const attendanceService = require(
  "../../src/services/attendance.service"
);

describe("Attendance Check-in Service", () => {
  const student = {
    id: 3,
    role: "STUDENT"
  };

  const validToken = "mock-qr-token";

  beforeEach(() => {
    jest.resetAllMocks();

    prisma.$transaction.mockImplementation(
      async (callback) => callback(prisma)
    );

    qrClient.verifyQR.mockResolvedValue({
      valid: true,
      sessionId: 1,
      classId: 1,

      expiresAt: new Date(
        Date.now() + 60000
      ).toISOString()
    });

    prisma.attendanceSession.findUnique
      .mockResolvedValue({
        id: 1,
        classId: 1,
        status: "OPEN"
      });

    prisma.enrollment.findUnique
      .mockResolvedValue({
        id: 1,
        studentId: 3,
        classId: 1
      });

    prisma.attendanceRecord.findFirst
      .mockResolvedValue(null);

    prisma.attendanceRecord.create
      .mockResolvedValue({
        id: 1,
        sessionId: 1,
        studentId: 3,
        checkedAt: new Date()
      });
  });

  test("should check in successfully", async () => {
    const result =
      await attendanceService.checkIn(
        validToken,
        student
      );

    expect(result.studentId).toBe(3);

    expect(result.sessionId).toBe(1);

    expect(
      prisma.attendanceRecord.create
    ).toHaveBeenCalledTimes(1);
  });

  test("should reject duplicate attendance", async () => {
    prisma.attendanceRecord.findFirst
      .mockResolvedValue({
        id: 1,
        sessionId: 1,
        studentId: 3
      });

    await expect(
      attendanceService.checkIn(
        validToken,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 409
    });

    expect(
      prisma.attendanceRecord.create
    ).not.toHaveBeenCalled();
  });

  test("should reject a closed session", async () => {
    prisma.attendanceSession.findUnique
      .mockResolvedValue({
        id: 1,
        classId: 1,
        status: "CLOSED"
      });

    await expect(
      attendanceService.checkIn(
        validToken,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 409
    });

    expect(
      prisma.attendanceRecord.create
    ).not.toHaveBeenCalled();
  });

  test("should reject an unenrolled student", async () => {
    prisma.enrollment.findUnique
      .mockResolvedValue(null);

    await expect(
      attendanceService.checkIn(
        validToken,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });

    expect(
      prisma.attendanceRecord.create
    ).not.toHaveBeenCalled();
  });

  test("should reject an expired QR", async () => {
    qrClient.verifyQR.mockResolvedValue({
      valid: true,
      sessionId: 1,
      classId: 1,

      expiresAt: new Date(
        Date.now() - 1000
      ).toISOString()
    });

    await expect(
      attendanceService.checkIn(
        validToken,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 400
    });

    expect(
      prisma.attendanceRecord.create
    ).not.toHaveBeenCalled();
  });

  test("should reject a missing session", async () => {
    prisma.attendanceSession.findUnique
      .mockResolvedValue(null);

    await expect(
      attendanceService.checkIn(
        validToken,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 404
    });
  });

  test("should reject non-student accounts", async () => {
    await expect(
      attendanceService.checkIn(
        validToken,
        {
          id: 2,
          role: "LECTURER"
        }
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });

    expect(
      qrClient.verifyQR
    ).not.toHaveBeenCalled();
  });

  test("should handle unavailable QR service", async () => {
    qrClient.verifyQR.mockRejectedValue(
      Object.assign(
        new Error("QR Service is unavailable"),
        {
          statusCode: 503
        }
      )
    );

    await expect(
      attendanceService.checkIn(
        validToken,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 503
    });

    expect(
      prisma.attendanceRecord.create
    ).not.toHaveBeenCalled();
  });

  test("should reject mismatched class ID", async () => {
    qrClient.verifyQR.mockResolvedValue({
      valid: true,
      sessionId: 1,
      classId: 999,

      expiresAt: new Date(
        Date.now() + 60000
      ).toISOString()
    });

    await expect(
      attendanceService.checkIn(
        validToken,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 400
    });

    expect(
      prisma.attendanceRecord.create
    ).not.toHaveBeenCalled();
  });

  test("should handle database unique constraint", async () => {
    prisma.attendanceRecord.create
      .mockRejectedValue(
        Object.assign(
          new Error("Unique constraint failed"),
          {
            code: "P2002"
          }
        )
      );

    await expect(
      attendanceService.checkIn(
        validToken,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 409
    });
  });
});
