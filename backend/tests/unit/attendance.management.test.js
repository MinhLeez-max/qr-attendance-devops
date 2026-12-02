
jest.mock("../../src/config/prisma", () => ({
  attendanceSession: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    updateMany: jest.fn()
  },

  enrollment: {
    findUnique: jest.fn(),
    findMany: jest.fn()
  },

  attendanceRecord: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    create: jest.fn()
  },

  $transaction: jest.fn()
}));

jest.mock("../../src/services/qrClient.service", () => ({
  generateQR: jest.fn(),
  verifyQR: jest.fn()
}));

jest.mock("../../src/services/class.service", () => ({
  buildClassScope: jest.fn(),
  requireClassAccess: jest.fn()
}));

const prisma = require("../../src/config/prisma");

const qrClient = require(
  "../../src/services/qrClient.service"
);

const classService = require(
  "../../src/services/class.service"
);

const attendanceService = require(
  "../../src/services/attendance.service"
);

const AppError = require("../../src/utils/AppError");

const admin = {
  id: 1,
  role: "ADMIN"
};

const lecturer = {
  id: 2,
  role: "LECTURER"
};

const student = {
  id: 3,
  role: "STUDENT"
};

const classroom = {
  id: 10,
  classCode: "DEVOPS01",
  className: "DevOps Fundamentals",
  lecturerId: 2
};

const session = {
  id: 20,
  classId: 10,
  title: "DevOps Session 1",
  status: "OPEN",
  startTime: new Date("2026-12-02T03:00:00Z"),
  endTime: null
};

const closedSession = {
  ...session,
  status: "CLOSED",
  endTime: new Date("2026-12-02T04:00:00Z")
};

const checkedAt = new Date(
  "2026-12-02T03:10:00Z"
);

const students = [
  {
    id: 3,
    fullName: "Student One",
    studentCode: "SV001",
    email: "student1@test.example"
  },
  {
    id: 4,
    fullName: "Student Two",
    studentCode: "SV002",
    email: "student2@test.example"
  },
  {
    id: 5,
    fullName: "Student Three",
    studentCode: "SV003",
    email: "student3@test.example"
  }
];

const enrollments = students.map(
  (item, index) => ({
    id: index + 1,
    studentId: item.id,
    classId: 10,
    student: item
  })
);

const record = {
  id: 1,
  sessionId: 20,
  studentId: 3,
  checkedAt
};

const sessionInclude = {
  class: {
    select: {
      id: true,
      classCode: true,
      className: true,
      lecturerId: true
    }
  },

  _count: {
    select: {
      records: true
    }
  }
};

beforeEach(() => {
  jest.resetAllMocks();

  classService.buildClassScope.mockReturnValue({});

  classService.requireClassAccess
    .mockResolvedValue(classroom);

  prisma.attendanceSession.findUnique
    .mockResolvedValue(session);

  prisma.attendanceSession.findFirst
    .mockResolvedValue(null);

  prisma.attendanceSession.findMany
    .mockResolvedValue([session]);

  prisma.attendanceSession.count
    .mockResolvedValue(1);

  prisma.attendanceSession.create
    .mockResolvedValue(session);

  prisma.attendanceSession.updateMany
    .mockResolvedValue({
      count: 1
    });

  prisma.enrollment.findUnique
    .mockResolvedValue(enrollments[0]);

  prisma.enrollment.findMany
    .mockResolvedValue(enrollments);

  prisma.attendanceRecord.findFirst
    .mockResolvedValue(null);

  prisma.attendanceRecord.findMany
    .mockResolvedValue([record]);

  prisma.attendanceRecord.count
    .mockResolvedValue(1);

  prisma.attendanceRecord.create
    .mockResolvedValue(record);

  qrClient.verifyQR.mockResolvedValue({
    valid: true,
    sessionId: 20,
    classId: 10,
    expiresAt: new Date(
      Date.now() + 60000
    ).toISOString()
  });

  prisma.$transaction.mockImplementation(
    (queries) => {
      if (typeof queries === "function") {
        return queries(prisma);
      }

      return Promise.all(queries);
    }
  );
});

// ==================== SESSION ACCESS ====================

describe("Attendance - requireSessionAccess", () => {
  test("should allow access to an existing session", async () => {
    const result =
      await attendanceService.requireSessionAccess(
        20,
        admin
      );

    expect(result).toEqual(session);

    expect(prisma.attendanceSession.findUnique)
      .toHaveBeenCalledWith({
        where: {
          id: 20
        }
      });

    expect(classService.requireClassAccess)
      .toHaveBeenCalledWith(
        10,
        admin,
        false
      );
  });

  test("should validate management access", async () => {
    await attendanceService.requireSessionAccess(
      20,
      lecturer,
      true
    );

    expect(classService.requireClassAccess)
      .toHaveBeenCalledWith(
        10,
        lecturer,
        true
      );
  });

  test("should reject a missing session", async () => {
    prisma.attendanceSession.findUnique
      .mockResolvedValue(null);

    await expect(
      attendanceService.requireSessionAccess(
        999,
        admin
      )
    ).rejects.toMatchObject({
      statusCode: 404,
      message: "Attendance session not found"
    });

    expect(classService.requireClassAccess)
      .not.toHaveBeenCalled();
  });

  test("should reject unauthorized class access", async () => {
    classService.requireClassAccess
      .mockRejectedValue(
        new AppError("Access denied", 403)
      );

    await expect(
      attendanceService.requireSessionAccess(
        20,
        student,
        true
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });
  });
});

// ==================== CREATE SESSION ====================

describe("Attendance - createSession", () => {
  test("should create an open attendance session", async () => {
    const result =
      await attendanceService.createSession(
        {
          classId: 10,
          title: "DevOps Session 1"
        },
        lecturer
      );

    expect(result).toEqual(session);

    expect(classService.requireClassAccess)
      .toHaveBeenCalledWith(
        10,
        lecturer,
        true
      );

    expect(prisma.attendanceSession.findFirst)
      .toHaveBeenCalledWith({
        where: {
          classId: 10,
          status: "OPEN"
        }
      });

    expect(prisma.attendanceSession.create)
      .toHaveBeenCalledWith({
        data: {
          classId: 10,
          title: "DevOps Session 1",
          status: "OPEN",
          startTime: expect.any(Date)
        },
        include: sessionInclude
      });

    expect(prisma.$transaction)
      .toHaveBeenCalledWith(
        expect.any(Function),
        {
          isolationLevel: "Serializable"
        }
      );
  });

  test("should reject creation when an open session exists", async () => {
    prisma.attendanceSession.findFirst
      .mockResolvedValue(session);

    await expect(
      attendanceService.createSession(
        {
          classId: 10,
          title: "Another Session"
        },
        lecturer
      )
    ).rejects.toMatchObject({
      statusCode: 409,
      message:
        "This class already has an open attendance session"
    });

    expect(prisma.attendanceSession.create)
      .not.toHaveBeenCalled();
  });

  test("should reject unauthorized session creation", async () => {
    classService.requireClassAccess
      .mockRejectedValue(
        new AppError("Access denied", 403)
      );

    await expect(
      attendanceService.createSession(
        {
          classId: 10,
          title: "Unauthorized Session"
        },
        student
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });

    expect(prisma.$transaction)
      .not.toHaveBeenCalled();
  });
});

// ==================== GET SESSIONS ====================

describe("Attendance - getSessions", () => {
  test("should return sessions with default pagination", async () => {
    const result =
      await attendanceService.getSessions(
        admin,
        {}
      );

    expect(result).toEqual({
      items: [session],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1
      }
    });

    expect(classService.buildClassScope)
      .toHaveBeenCalledWith(admin);

    expect(prisma.attendanceSession.findMany)
      .toHaveBeenCalledWith({
        where: {
          class: {
            is: {}
          }
        },
        include: sessionInclude,
        skip: 0,
        take: 10,
        orderBy: {
          startTime: "desc"
        }
      });
  });

  test("should filter sessions and calculate pagination", async () => {
    classService.buildClassScope.mockReturnValue({
      lecturerId: 2
    });

    prisma.attendanceSession.count
      .mockResolvedValue(21);

    const result =
      await attendanceService.getSessions(
        lecturer,
        {
          classId: 10,
          status: "OPEN",
          page: 2,
          limit: 10
        }
      );

    const expectedWhere = {
      class: {
        is: {
          lecturerId: 2
        }
      },
      classId: 10,
      status: "OPEN"
    };

    expect(prisma.attendanceSession.findMany)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          where: expectedWhere,
          skip: 10,
          take: 10
        })
      );

    expect(prisma.attendanceSession.count)
      .toHaveBeenCalledWith({
        where: expectedWhere
      });

    expect(result.pagination).toEqual({
      page: 2,
      limit: 10,
      total: 21,
      totalPages: 3
    });
  });

  test("should return empty sessions", async () => {
    prisma.attendanceSession.findMany
      .mockResolvedValue([]);

    prisma.attendanceSession.count
      .mockResolvedValue(0);

    const result =
      await attendanceService.getSessions(
        admin,
        {}
      );

    expect(result.items).toEqual([]);

    expect(result.pagination.totalPages)
      .toBe(0);
  });
});

// ==================== SESSION DETAIL ====================

describe("Attendance - getSessionById", () => {
  test("should return session details", async () => {
    const details = {
      ...session,
      class: classroom,
      _count: {
        records: 1
      }
    };

    prisma.attendanceSession.findUnique
      .mockResolvedValueOnce(session)
      .mockResolvedValueOnce(details);

    const result =
      await attendanceService.getSessionById(
        20,
        admin
      );

    expect(result).toEqual(details);

    expect(prisma.attendanceSession.findUnique)
      .toHaveBeenCalledTimes(2);

    expect(prisma.attendanceSession.findUnique)
      .toHaveBeenLastCalledWith({
        where: {
          id: 20
        },
        include: sessionInclude
      });
  });

  test("should reject access to missing session details", async () => {
    prisma.attendanceSession.findUnique
      .mockResolvedValue(null);

    await expect(
      attendanceService.getSessionById(
        999,
        admin
      )
    ).rejects.toMatchObject({
      statusCode: 404
    });
  });
});

// ==================== CLOSE SESSION ====================

describe("Attendance - closeSession", () => {
  test("should close an open attendance session", async () => {
    prisma.attendanceSession.findUnique
      .mockResolvedValueOnce(session)
      .mockResolvedValueOnce(closedSession);

    const result =
      await attendanceService.closeSession(
        20,
        lecturer
      );

    expect(result).toEqual(closedSession);

    expect(prisma.attendanceSession.updateMany)
      .toHaveBeenCalledWith({
        where: {
          id: 20,
          status: "OPEN"
        },
        data: {
          status: "CLOSED",
          endTime: expect.any(Date)
        }
      });

    expect(classService.requireClassAccess)
      .toHaveBeenCalledWith(
        10,
        lecturer,
        true
      );
  });

  test("should reject an already closed session", async () => {
    prisma.attendanceSession.findUnique
      .mockResolvedValue(closedSession);

    prisma.attendanceSession.updateMany
      .mockResolvedValue({
        count: 0
      });

    await expect(
      attendanceService.closeSession(
        20,
        lecturer
      )
    ).rejects.toMatchObject({
      statusCode: 409,
      message:
        "Attendance session is already closed"
    });
  });

  test("should reject unauthorized session closure", async () => {
    classService.requireClassAccess
      .mockRejectedValue(
        new AppError("Access denied", 403)
      );

    await expect(
      attendanceService.closeSession(
        20,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });

    expect(prisma.attendanceSession.updateMany)
      .not.toHaveBeenCalled();
  });
});

// ==================== ATTENDANCE RECORDS ====================

describe("Attendance - getSessionRecords", () => {
  test("should calculate statistics for an open session", async () => {
    const result =
      await attendanceService.getSessionRecords(
        20,
        lecturer
      );

    expect(result).toEqual({
      sessionId: 20,
      sessionStatus: "OPEN",
      statistics: {
        totalStudents: 3,
        present: 1,
        absent: 0,
        pending: 2,
        attendanceRate: 33.33
      },
      items: [
        {
          student: students[0],
          status: "PRESENT",
          checkedAt
        },
        {
          student: students[1],
          status: "PENDING",
          checkedAt: null
        },
        {
          student: students[2],
          status: "PENDING",
          checkedAt: null
        }
      ]
    });

    expect(prisma.enrollment.findMany)
      .toHaveBeenCalledWith({
        where: {
          classId: 10
        },
        include: {
          student: {
            select: {
              id: true,
              fullName: true,
              studentCode: true,
              email: true
            }
          }
        },
        orderBy: {
          student: {
            studentCode: "asc"
          }
        }
      });

    expect(prisma.attendanceRecord.findMany)
      .toHaveBeenCalledWith({
        where: {
          sessionId: 20
        }
      });

    expect(prisma.$transaction)
      .toHaveBeenCalledWith(
        expect.any(Array),
        {
          isolationLevel: "RepeatableRead"
        }
      );
  });

  test("should mark missing students absent in a closed session", async () => {
    prisma.attendanceSession.findUnique
      .mockResolvedValue(closedSession);

    const result =
      await attendanceService.getSessionRecords(
        20,
        admin
      );

    expect(result.sessionStatus).toBe("CLOSED");

    expect(result.statistics).toEqual({
      totalStudents: 3,
      present: 1,
      absent: 2,
      pending: 0,
      attendanceRate: 33.33
    });

    expect(
      result.items.map((item) => item.status)
    ).toEqual([
      "PRESENT",
      "ABSENT",
      "ABSENT"
    ]);
  });

  test("should return zero statistics for an empty class", async () => {
    prisma.enrollment.findMany
      .mockResolvedValue([]);

    prisma.attendanceRecord.findMany
      .mockResolvedValue([]);

    const result =
      await attendanceService.getSessionRecords(
        20,
        admin
      );

    expect(result.items).toEqual([]);

    expect(result.statistics).toEqual({
      totalStudents: 0,
      present: 0,
      absent: 0,
      pending: 0,
      attendanceRate: 0
    });
  });

  test("should calculate a 100 percent attendance rate", async () => {
    prisma.attendanceRecord.findMany
      .mockResolvedValue(
        students.map((item, index) => ({
          id: index + 1,
          sessionId: 20,
          studentId: item.id,
          checkedAt
        }))
      );

    const result =
      await attendanceService.getSessionRecords(
        20,
        lecturer
      );

    expect(result.statistics).toEqual({
      totalStudents: 3,
      present: 3,
      absent: 0,
      pending: 0,
      attendanceRate: 100
    });
  });
});

// ==================== ATTENDANCE HISTORY ====================

describe("Attendance - getHistory", () => {
  test("should return student attendance history", async () => {
    const result =
      await attendanceService.getHistory(
        student,
        {}
      );

    expect(result).toEqual({
      items: [record],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1
      }
    });

    expect(prisma.attendanceRecord.findMany)
      .toHaveBeenCalledWith({
        where: {
          studentId: 3
        },
        include: {
          session: {
            include: {
              class: {
                select: {
                  id: true,
                  classCode: true,
                  className: true
                }
              }
            }
          }
        },
        skip: 0,
        take: 10,
        orderBy: {
          checkedAt: "desc"
        }
      });
  });

  test("should filter history by class and paginate", async () => {
    prisma.attendanceRecord.count
      .mockResolvedValue(12);

    const result =
      await attendanceService.getHistory(
        student,
        {
          classId: 10,
          page: 2,
          limit: 5
        }
      );

    const expectedWhere = {
      studentId: 3,
      session: {
        classId: 10
      }
    };

    expect(prisma.attendanceRecord.findMany)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          where: expectedWhere,
          skip: 5,
          take: 5
        })
      );

    expect(prisma.attendanceRecord.count)
      .toHaveBeenCalledWith({
        where: expectedWhere
      });

    expect(result.pagination).toEqual({
      page: 2,
      limit: 5,
      total: 12,
      totalPages: 3
    });
  });

  test("should return empty attendance history", async () => {
    prisma.attendanceRecord.findMany
      .mockResolvedValue([]);

    prisma.attendanceRecord.count
      .mockResolvedValue(0);

    const result =
      await attendanceService.getHistory(
        student,
        {}
      );

    expect(result.items).toEqual([]);

    expect(result.pagination.totalPages)
      .toBe(0);
  });
});

// ==================== GENERATE SESSION QR ====================

describe("Attendance - generateSessionQR", () => {
  test("should generate QR for an open session", async () => {
    const qrData = {
      token: "mock-qr-token",
      qrImage: "data:image/png;base64,mock",
      sessionId: 20,
      classId: 10,
      expiresIn: 60
    };

    qrClient.generateQR
      .mockResolvedValue(qrData);

    const result =
      await attendanceService.generateSessionQR(
        20,
        lecturer
      );

    expect(result).toEqual(qrData);

    expect(qrClient.generateQR)
      .toHaveBeenCalledWith(
        20,
        10
      );
  });

  test("should reject QR generation for a closed session", async () => {
    prisma.attendanceSession.findUnique
      .mockResolvedValue(closedSession);

    await expect(
      attendanceService.generateSessionQR(
        20,
        lecturer
      )
    ).rejects.toMatchObject({
      statusCode: 409,
      message: "Attendance session is closed"
    });

    expect(qrClient.generateQR)
      .not.toHaveBeenCalled();
  });

  test("should propagate QR Service errors", async () => {
    qrClient.generateQR.mockRejectedValue(
      new AppError(
        "QR Service is unavailable",
        503
      )
    );

    await expect(
      attendanceService.generateSessionQR(
        20,
        lecturer
      )
    ).rejects.toMatchObject({
      statusCode: 503
    });
  });
});

// ==================== CHECK-IN ADDITIONAL TESTS ====================

describe("Attendance - additional checkIn cases", () => {
  test("should reject an invalid verified QR token", async () => {
    qrClient.verifyQR.mockResolvedValue({
      valid: false
    });

    await expect(
      attendanceService.checkIn(
        "invalid-token",
        student
      )
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "Invalid QR code"
    });

    expect(prisma.$transaction)
      .not.toHaveBeenCalled();
  });

  test("should reject an invalid expiration date", async () => {
    qrClient.verifyQR.mockResolvedValue({
      valid: true,
      sessionId: 20,
      classId: 10,
      expiresAt: "invalid-date"
    });

    await expect(
      attendanceService.checkIn(
        "mock-token",
        student
      )
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "QR code has expired"
    });

    expect(prisma.attendanceRecord.create)
      .not.toHaveBeenCalled();
  });

  test("should propagate unexpected database errors", async () => {
    const error = new Error(
      "Database unavailable"
    );

    prisma.attendanceRecord.create
      .mockRejectedValue(error);

    await expect(
      attendanceService.checkIn(
        "mock-token",
        student
      )
    ).rejects.toBe(error);
  });
});
