
const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const lecturerSelect = {
  id: true,
  fullName: true,
  email: true
};

const studentSelect = {
  id: true,
  fullName: true,
  email: true,
  studentCode: true
};

// ==================== ACCESS CONTROL ====================

function buildClassScope(user) {
  if (user.role === "ADMIN") {
    return {};
  }

  if (user.role === "LECTURER") {
    return {
      lecturerId: user.id
    };
  }

  if (user.role === "STUDENT") {
    return {
      enrollments: {
        some: {
          studentId: user.id
        }
      }
    };
  }

  throw new AppError("Access denied", 403);
}

async function requireClassAccess(
  classId,
  user,
  manage = false
) {
  const classroom = await prisma.class.findUnique({
    where: {
      id: classId
    }
  });

  if (!classroom) {
    throw new AppError("Class not found", 404);
  }

  if (user.role === "ADMIN") {
    return classroom;
  }

  if (
    user.role === "LECTURER" &&
    classroom.lecturerId === user.id
  ) {
    return classroom;
  }

  if (
    user.role === "STUDENT" &&
    !manage
  ) {
    const enrollment =
      await prisma.enrollment.findUnique({
        where: {
          studentId_classId: {
            studentId: user.id,
            classId
          }
        }
      });

    if (enrollment) {
      return classroom;
    }
  }

  throw new AppError(
    "You do not have access to this class",
    403
  );
}

// ==================== GET CLASSES ====================

async function getClasses(user, query) {
  const {
    page = 1,
    limit = 10,
    search = ""
  } = query;

  const where = buildClassScope(user);

  if (search) {
    where.OR = [
      {
        classCode: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        className: {
          contains: search,
          mode: "insensitive"
        }
      }
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.class.findMany({
      where,

      include: {
        lecturer: {
          select: lecturerSelect
        },

        _count: {
          select: {
            enrollments: true,
            sessions: true
          }
        }
      },

      skip: (page - 1) * limit,
      take: limit,

      orderBy: {
        id: "desc"
      }
    }),

    prisma.class.count({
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

// ==================== GET CLASS DETAIL ====================

async function getClassById(classId, user) {
  await requireClassAccess(classId, user);

  return prisma.class.findUnique({
    where: {
      id: classId
    },

    include: {
      lecturer: {
        select: lecturerSelect
      },

      _count: {
        select: {
          enrollments: true,
          sessions: true
        }
      }
    }
  });
}

// ==================== VALIDATE LECTURER ====================

async function validateLecturer(lecturerId) {
  const lecturer = await prisma.user.findUnique({
    where: {
      id: lecturerId
    }
  });

  if (
    !lecturer ||
    lecturer.role !== "LECTURER"
  ) {
    throw new AppError(
      "Invalid lecturer",
      400
    );
  }
}

// ==================== CREATE CLASS ====================

async function createClass(data) {
  await validateLecturer(data.lecturerId);

  return prisma.class.create({
    data: {
      classCode: data.classCode.toUpperCase(),
      className: data.className,
      lecturerId: data.lecturerId
    },

    include: {
      lecturer: {
        select: lecturerSelect
      }
    }
  });
}

// ==================== UPDATE CLASS ====================

async function updateClass(classId, data) {
  if (data.lecturerId !== undefined) {
    await validateLecturer(data.lecturerId);
  }

  if (data.classCode !== undefined) {
    data.classCode =
      data.classCode.toUpperCase();
  }

  return prisma.class.update({
    where: {
      id: classId
    },

    data,

    include: {
      lecturer: {
        select: lecturerSelect
      }
    }
  });
}

// ==================== GET STUDENTS ====================

async function getClassStudents(classId, user) {
  await requireClassAccess(
    classId,
    user,
    true
  );

  return prisma.enrollment.findMany({
    where: {
      classId
    },

    select: {
      id: true,
      enrolledAt: true,

      student: {
        select: studentSelect
      }
    },

    orderBy: {
      student: {
        studentCode: "asc"
      }
    }
  });
}

// ==================== ADD STUDENT ====================

async function addStudent(
  classId,
  studentId,
  user
) {
  await requireClassAccess(
    classId,
    user,
    true
  );

  const student = await prisma.user.findUnique({
    where: {
      id: studentId
    }
  });

  if (
    !student ||
    student.role !== "STUDENT"
  ) {
    throw new AppError(
      "Invalid student",
      400
    );
  }

  return prisma.enrollment.create({
    data: {
      classId,
      studentId
    },

    include: {
      student: {
        select: studentSelect
      }
    }
  });
}

// ==================== REMOVE STUDENT ====================

async function removeStudent(
  classId,
  studentId,
  user
) {
  await requireClassAccess(
    classId,
    user,
    true
  );

  return prisma.$transaction(async (tx) => {
    const sessionCount =
      await tx.attendanceSession.count({
        where: {
          classId
        }
      });

    if (sessionCount > 0) {
      throw new AppError(
        "Cannot remove students after attendance sessions have been created",
        409
      );
    }

    return tx.enrollment.delete({
      where: {
        studentId_classId: {
          studentId,
          classId
        }
      }
    });
  }, {
    isolationLevel: "Serializable"
  });
}

module.exports = {
  buildClassScope,
  requireClassAccess,
  getClasses,
  getClassById,
  createClass,
  updateClass,
  getClassStudents,
  addStudent,
  removeStudent
};
