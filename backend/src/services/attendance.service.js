
const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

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

module.exports = {
  requireSessionAccess,
  createSession,
  getSessions,
  getSessionById,
  closeSession,
  getSessionRecords,
  getHistory
};
