
const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");
const qrClient = require("./qrClient.service");
const {
  buildClassScope,
  requireClassAccess
} = require("./class.service");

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

// ==================== SESSION ACCESS ====================

async function requireSessionAccess(
  sessionId,
  user,
  manage = false
) {
  const session =
    await prisma.attendanceSession.findUnique({
      where: {
        id: sessionId
      }
    });

  if (!session) {
    throw new AppError(
      "Attendance session not found",
      404
    );
  }

  await requireClassAccess(
    session.classId,
    user,
    manage
  );

  return session;
}

// ==================== CREATE SESSION ====================

async function createSession(data, user) {
  await requireClassAccess(
    data.classId,
    user,
    true
  );

  return prisma.$transaction(async (tx) => {
    const existingSession =
      await tx.attendanceSession.findFirst({
        where: {
          classId: data.classId,
          status: "OPEN"
        }
      });

    if (existingSession) {
      throw new AppError(
        "This class already has an open attendance session",
        409
      );
    }

    return tx.attendanceSession.create({
      data: {
        classId: data.classId,
        title: data.title,
        status: "OPEN",
        startTime: new Date()
      },

      include: sessionInclude
    });

  }, {
    isolationLevel: "Serializable"
  });
}

// ==================== GET SESSIONS ====================

async function getSessions(user, query) {
  const {
    classId,
    status,
    page = 1,
    limit = 10
  } = query;

  const where = {
    class: {
      is: buildClassScope(user)
    }
  };

  if (classId !== undefined) {
    where.classId = classId;
  }

  if (status !== undefined) {
    where.status = status;
  }

  const [items, total] = await prisma.$transaction([
    prisma.attendanceSession.findMany({
      where,
      include: sessionInclude,

      skip: (page - 1) * limit,
      take: limit,

      orderBy: {
        startTime: "desc"
      }
    }),

    prisma.attendanceSession.count({
      where
    })
  ]);

  return {
    items,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

// ==================== SESSION DETAIL ====================

async function getSessionById(sessionId, user) {
  await requireSessionAccess(
    sessionId,
    user
  );

  return prisma.attendanceSession.findUnique({
    where: {
      id: sessionId
    },

    include: sessionInclude
  });
}

// ==================== CLOSE SESSION ====================

async function closeSession(sessionId, user) {
  await requireSessionAccess(
    sessionId,
    user,
    true
  );

  const result =
    await prisma.attendanceSession.updateMany({
      where: {
        id: sessionId,
        status: "OPEN"
      },

      data: {
        status: "CLOSED",
        endTime: new Date()
      }
    });

  if (result.count === 0) {
    throw new AppError(
      "Attendance session is already closed",
      409
    );
  }

  return prisma.attendanceSession.findUnique({
    where: {
      id: sessionId
    },

    include: sessionInclude
  });
}

// ==================== ATTENDANCE RECORDS ====================

async function getSessionRecords(
  sessionId,
  user
) {
  const session = await requireSessionAccess(
    sessionId,
    user,
    true
  );

  const [enrollments, records] =
    await prisma.$transaction([
      prisma.enrollment.findMany({
        where: {
          classId: session.classId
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
      }),

      prisma.attendanceRecord.findMany({
        where: {
          sessionId
        }
      })
    ], {
      isolationLevel: "RepeatableRead"
    });

  const recordMap = new Map(
    records.map((record) => [
      record.studentId,
      record
    ])
  );

  const items = enrollments.map(
    (enrollment) => {
      const record = recordMap.get(
        enrollment.studentId
      );

      return {
        student: enrollment.student,

        status: record
          ? "PRESENT"
          : session.status === "OPEN"
            ? "PENDING"
            : "ABSENT",

        checkedAt: record
          ? record.checkedAt
          : null
      };
    }
  );

  const totalStudents = items.length;

  const present = items.filter(
    (item) => item.status === "PRESENT"
  ).length;

  const absent = items.filter(
    (item) => item.status === "ABSENT"
  ).length;

  const pending = items.filter(
    (item) => item.status === "PENDING"
  ).length;

  const attendanceRate = totalStudents > 0
    ? Number(
        ((present / totalStudents) * 100)
          .toFixed(2)
      )
    : 0;

  return {
    sessionId,
    sessionStatus: session.status,

    statistics: {
      totalStudents,
      present,
      absent,
      pending,
      attendanceRate
    },

    items
  };
}

// ==================== STUDENT HISTORY ====================

async function getHistory(user, query) {
  const {
    page = 1,
    limit = 10,
    classId
  } = query;

  const where = {
    studentId: user.id
  };

  if (classId !== undefined) {
    where.session = {
      classId
    };
  }

  const [items, total] = await prisma.$transaction([
    prisma.attendanceRecord.findMany({
      where,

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

      skip: (page - 1) * limit,
      take: limit,

      orderBy: {
        checkedAt: "desc"
      }
    }),

    prisma.attendanceRecord.count({
      where
    })
  ]);

  return {
    items,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}
async function generateSessionQR(sessionId, user) {
  const session = await requireSessionAccess(
    sessionId,
    user,
    true
  );

  if (session.status !== "OPEN") {
    throw new AppError(
      "Attendance session is closed",
      409
    );
  }

  return qrClient.generateQR(
    session.id,
    session.classId
  );
}
async function checkIn(token, user) {
  if (user.role !== "STUDENT") {
    throw new AppError(
      "Only students can check in",
      403
    );
  }

  const verified = await qrClient.verifyQR(token);

  if (verified.valid !== true) {
    throw new AppError("Invalid QR code", 400);
  }

  try {
    return await prisma.$transaction(
      async (tx) => {
        const session =
          await tx.attendanceSession.findUnique({
            where: {
              id: verified.sessionId
            }
          });

        if (!session) {
          throw new AppError(
            "Attendance session not found",
            404
          );
        }

        if (session.status !== "OPEN") {
          throw new AppError(
            "Attendance session is closed",
            409
          );
        }

        if (session.classId !== verified.classId) {
          throw new AppError(
            "Invalid QR code",
            400
          );
        }

        const enrollment =
          await tx.enrollment.findUnique({
            where: {
              studentId_classId: {
                studentId: user.id,
                classId: session.classId
              }
            }
          });

        if (!enrollment) {
          throw new AppError(
            "You are not enrolled in this class",
            403
          );
        }

        const existingRecord =
          await tx.attendanceRecord.findFirst({
            where: {
              sessionId: session.id,
              studentId: user.id
            }
          });

        if (existingRecord) {
          throw new AppError(
            "You have already checked in",
            409
          );
        }

        const now = new Date();

        const expiresAt = Date.parse(
          verified.expiresAt
        );

        if (
          !Number.isFinite(expiresAt) ||
          now.getTime() >= expiresAt
        ) {
          throw new AppError(
            "QR code has expired",
            400
          );
        }

        return tx.attendanceRecord.create({
          data: {
            sessionId: session.id,
            studentId: user.id,
            checkedAt: now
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
            },

            student: {
              select: {
                id: true,
                fullName: true,
                studentCode: true
              }
            }
          }
        });
      },

      {
        isolationLevel: "Serializable"
      }
    );

  } catch (error) {
    if (error.code === "P2002") {
      throw new AppError(
        "You have already checked in",
        409
      );
    }

    throw error;
  }
}
module.exports = {
  requireSessionAccess,
  createSession,
  getSessions,
  getSessionById,
  closeSession,
  getSessionRecords,
  getHistory,
  generateSessionQR,
  checkIn
};
