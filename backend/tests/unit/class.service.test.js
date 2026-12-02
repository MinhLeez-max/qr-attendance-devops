
jest.mock("../../src/config/prisma", () => ({
  class: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn()
  },

  user: {
    findUnique: jest.fn()
  },

  enrollment: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    delete: jest.fn()
  },

  attendanceSession: {
    count: jest.fn()
  },

  $transaction: jest.fn()
}));

const prisma = require("../../src/config/prisma");
const classService = require("../../src/services/class.service");

const admin = {
  id: 1,
  role: "ADMIN"
};

const lecturer = {
  id: 2,
  fullName: "Test Lecturer",
  email: "lecturer@test.example",
  role: "LECTURER"
};

const student = {
  id: 3,
  fullName: "Test Student",
  email: "student@test.example",
  studentCode: "SV001",
  role: "STUDENT"
};

const otherLecturer = {
  id: 99,
  role: "LECTURER"
};

const classroom = {
  id: 10,
  classCode: "DEVOPS01",
  className: "DevOps Fundamentals",
  lecturerId: 2
};

const enrollment = {
  id: 1,
  classId: 10,
  studentId: 3
};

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

beforeEach(() => {
  jest.resetAllMocks();

  prisma.class.findUnique.mockResolvedValue(classroom);

  prisma.class.findMany.mockResolvedValue([classroom]);

  prisma.class.count.mockResolvedValue(1);

  prisma.enrollment.findUnique.mockResolvedValue(enrollment);

  prisma.attendanceSession.count.mockResolvedValue(0);

  prisma.$transaction.mockImplementation(
    (queries) => {
      if (typeof queries === "function") {
        return queries(prisma);
      }

      return Promise.all(queries);
    }
  );
});

// ==================== CLASS SCOPE ====================

describe("Class Service - buildClassScope", () => {
  test("should allow admin to access all classes", () => {
    expect(
      classService.buildClassScope(admin)
    ).toEqual({});
  });

  test("should scope lecturer to assigned classes", () => {
    expect(
      classService.buildClassScope(lecturer)
    ).toEqual({
      lecturerId: 2
    });
  });

  test("should scope student to enrolled classes", () => {
    expect(
      classService.buildClassScope(student)
    ).toEqual({
      enrollments: {
        some: {
          studentId: 3
        }
      }
    });
  });

  test("should reject unsupported roles", () => {
    expect(() =>
      classService.buildClassScope({
        id: 100,
        role: "UNKNOWN"
      })
    ).toThrow("Access denied");
  });
});

// ==================== ACCESS CONTROL ====================

describe("Class Service - requireClassAccess", () => {
  test("should reject a nonexistent class", async () => {
    prisma.class.findUnique.mockResolvedValue(null);

    await expect(
      classService.requireClassAccess(999, admin)
    ).rejects.toMatchObject({
      statusCode: 404,
      message: "Class not found"
    });
  });

  test("should allow admin to access a class", async () => {
    const result =
      await classService.requireClassAccess(10, admin);

    expect(result).toEqual(classroom);

    expect(prisma.class.findUnique)
      .toHaveBeenCalledWith({
        where: {
          id: 10
        }
      });
  });

  test("should allow the assigned lecturer", async () => {
    await expect(
      classService.requireClassAccess(
        10,
        lecturer,
        true
      )
    ).resolves.toEqual(classroom);
  });

  test("should reject an unrelated lecturer", async () => {
    await expect(
      classService.requireClassAccess(
        10,
        otherLecturer
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });
  });

  test("should allow an enrolled student to view a class", async () => {
    await expect(
      classService.requireClassAccess(10, student)
    ).resolves.toEqual(classroom);

    expect(prisma.enrollment.findUnique)
      .toHaveBeenCalledWith({
        where: {
          studentId_classId: {
            studentId: 3,
            classId: 10
          }
        }
      });
  });

  test("should reject a student who is not enrolled", async () => {
    prisma.enrollment.findUnique.mockResolvedValue(null);

    await expect(
      classService.requireClassAccess(10, student)
    ).rejects.toMatchObject({
      statusCode: 403
    });
  });

  test("should prevent students from managing classes", async () => {
    await expect(
      classService.requireClassAccess(
        10,
        student,
        true
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });

    expect(prisma.enrollment.findUnique)
      .not.toHaveBeenCalled();
  });
});

// ==================== GET CLASSES ====================

describe("Class Service - getClasses", () => {
  test("should return classes with default pagination", async () => {
    const result =
      await classService.getClasses(admin, {});

    expect(result).toEqual({
      items: [classroom],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1
      }
    });

    expect(prisma.class.findMany)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          where: {},
          skip: 0,
          take: 10,
          orderBy: {
            id: "desc"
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
        })
      );
  });

  test("should return only assigned lecturer classes", async () => {
    await classService.getClasses(lecturer, {});

    expect(prisma.class.findMany)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            lecturerId: 2
          }
        })
      );

    expect(prisma.class.count)
      .toHaveBeenCalledWith({
        where: {
          lecturerId: 2
        }
      });
  });

  test("should search classes and calculate pagination", async () => {
    prisma.class.count.mockResolvedValue(21);

    const result =
      await classService.getClasses(admin, {
        page: 2,
        limit: 10,
        search: "devops"
      });

    const expectedWhere = {
      OR: [
        {
          classCode: {
            contains: "devops",
            mode: "insensitive"
          }
        },
        {
          className: {
            contains: "devops",
            mode: "insensitive"
          }
        }
      ]
    };

    expect(prisma.class.findMany)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          where: expectedWhere,
          skip: 10,
          take: 10
        })
      );

    expect(prisma.class.count)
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

  test("should return an empty list for a student", async () => {
    prisma.class.findMany.mockResolvedValue([]);

    prisma.class.count.mockResolvedValue(0);

    const result =
      await classService.getClasses(student, {});

    expect(result.items).toEqual([]);

    expect(result.pagination.totalPages).toBe(0);

    expect(prisma.class.findMany)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            enrollments: {
              some: {
                studentId: 3
              }
            }
          }
        })
      );
  });
});

// ==================== CLASS DETAIL ====================

describe("Class Service - getClassById", () => {
  test("should return class details after access validation", async () => {
    const details = {
      ...classroom,
      lecturer: {
        id: 2,
        fullName: lecturer.fullName,
        email: lecturer.email
      },
      _count: {
        enrollments: 20,
        sessions: 5
      }
    };

    prisma.class.findUnique
      .mockResolvedValueOnce(classroom)
      .mockResolvedValueOnce(details);

    const result =
      await classService.getClassById(10, admin);

    expect(result).toEqual(details);

    expect(prisma.class.findUnique)
      .toHaveBeenCalledTimes(2);

    expect(prisma.class.findUnique)
      .toHaveBeenLastCalledWith({
        where: {
          id: 10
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
  });

  test("should reject unauthorized class details", async () => {
    await expect(
      classService.getClassById(
        10,
        otherLecturer
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });

    expect(prisma.class.findUnique)
      .toHaveBeenCalledTimes(1);
  });
});

// ==================== CREATE CLASS ====================

describe("Class Service - createClass", () => {
  test("should create a class with an uppercase code", async () => {
    prisma.user.findUnique.mockResolvedValue(lecturer);

    prisma.class.create.mockResolvedValue(classroom);

    const result =
      await classService.createClass({
        classCode: "devops01",
        className: "DevOps Fundamentals",
        lecturerId: 2
      });

    expect(result).toEqual(classroom);

    expect(prisma.user.findUnique)
      .toHaveBeenCalledWith({
        where: {
          id: 2
        }
      });

    expect(prisma.class.create)
      .toHaveBeenCalledWith({
        data: {
          classCode: "DEVOPS01",
          className: "DevOps Fundamentals",
          lecturerId: 2
        },
        include: {
          lecturer: {
            select: lecturerSelect
          }
        }
      });
  });

  test("should reject a nonexistent lecturer", async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      classService.createClass({
        classCode: "devops01",
        className: "DevOps Fundamentals",
        lecturerId: 999
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "Invalid lecturer"
    });

    expect(prisma.class.create)
      .not.toHaveBeenCalled();
  });

  test("should reject a user who is not a lecturer", async () => {
    prisma.user.findUnique.mockResolvedValue(student);

    await expect(
      classService.createClass({
        classCode: "devops01",
        className: "DevOps Fundamentals",
        lecturerId: 3
      })
    ).rejects.toMatchObject({
      statusCode: 400
    });

    expect(prisma.class.create)
      .not.toHaveBeenCalled();
  });
});

// ==================== UPDATE CLASS ====================

describe("Class Service - updateClass", () => {
  test("should update the class name", async () => {
    const updatedClass = {
      ...classroom,
      className: "Advanced DevOps"
    };

    prisma.class.update.mockResolvedValue(updatedClass);

    const result =
      await classService.updateClass(10, {
        className: "Advanced DevOps"
      });

    expect(result).toEqual(updatedClass);

    expect(prisma.user.findUnique)
      .not.toHaveBeenCalled();

    expect(prisma.class.update)
      .toHaveBeenCalledWith({
        where: {
          id: 10
        },
        data: {
          className: "Advanced DevOps"
        },
        include: {
          lecturer: {
            select: lecturerSelect
          }
        }
      });
  });

  test("should convert an updated class code to uppercase", async () => {
    prisma.class.update.mockResolvedValue({
      ...classroom,
      classCode: "DEVOPS02"
    });

    await classService.updateClass(10, {
      classCode: "devops02"
    });

    expect(prisma.class.update)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            classCode: "DEVOPS02"
          }
        })
      );
  });

  test("should validate and update the assigned lecturer", async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 5,
      role: "LECTURER"
    });

    prisma.class.update.mockResolvedValue({
      ...classroom,
      lecturerId: 5
    });

    const result =
      await classService.updateClass(10, {
        lecturerId: 5
      });

    expect(result.lecturerId).toBe(5);

    expect(prisma.user.findUnique)
      .toHaveBeenCalledWith({
        where: {
          id: 5
        }
      });

    expect(prisma.class.update)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            lecturerId: 5
          }
        })
      );
  });

  test("should reject an invalid lecturer update", async () => {
    prisma.user.findUnique.mockResolvedValue(student);

    await expect(
      classService.updateClass(10, {
        lecturerId: 3
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "Invalid lecturer"
    });

    expect(prisma.class.update)
      .not.toHaveBeenCalled();
  });
});

// ==================== GET STUDENTS ====================

describe("Class Service - getClassStudents", () => {
  test("should return enrolled students", async () => {
    const students = [
      {
        id: 1,
        enrolledAt: new Date("2026-12-01"),
        student: {
          id: 3,
          fullName: student.fullName,
          email: student.email,
          studentCode: "SV001"
        }
      }
    ];

    prisma.enrollment.findMany.mockResolvedValue(students);

    const result =
      await classService.getClassStudents(
        10,
        lecturer
      );

    expect(result).toEqual(students);

    expect(prisma.enrollment.findMany)
      .toHaveBeenCalledWith({
        where: {
          classId: 10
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
  });

  test("should reject unauthorized student list access", async () => {
    await expect(
      classService.getClassStudents(
        10,
        student
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });

    expect(prisma.enrollment.findMany)
      .not.toHaveBeenCalled();
  });
});

// ==================== ADD STUDENT ====================

describe("Class Service - addStudent", () => {
  test("should enroll a valid student", async () => {
    prisma.user.findUnique.mockResolvedValue(student);

    prisma.enrollment.create.mockResolvedValue(enrollment);

    const result =
      await classService.addStudent(
        10,
        3,
        lecturer
      );

    expect(result).toEqual(enrollment);

    expect(prisma.user.findUnique)
      .toHaveBeenCalledWith({
        where: {
          id: 3
        }
      });

    expect(prisma.enrollment.create)
      .toHaveBeenCalledWith({
        data: {
          classId: 10,
          studentId: 3
        },
        include: {
          student: {
            select: studentSelect
          }
        }
      });
  });

  test("should reject a nonexistent student", async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      classService.addStudent(10, 999, admin)
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "Invalid student"
    });

    expect(prisma.enrollment.create)
      .not.toHaveBeenCalled();
  });

  test("should reject enrollment of a non-student user", async () => {
    prisma.user.findUnique.mockResolvedValue(lecturer);

    await expect(
      classService.addStudent(10, 2, admin)
    ).rejects.toMatchObject({
      statusCode: 400
    });

    expect(prisma.enrollment.create)
      .not.toHaveBeenCalled();
  });

  test("should propagate duplicate enrollment errors", async () => {
    prisma.user.findUnique.mockResolvedValue(student);

    const error = Object.assign(
      new Error("Unique constraint failed"),
      {
        code: "P2002"
      }
    );

    prisma.enrollment.create.mockRejectedValue(error);

    await expect(
      classService.addStudent(10, 3, admin)
    ).rejects.toMatchObject({
      code: "P2002"
    });
  });
});

// ==================== REMOVE STUDENT ====================

describe("Class Service - removeStudent", () => {
  test("should remove a student when no sessions exist", async () => {
    prisma.attendanceSession.count.mockResolvedValue(0);

    prisma.enrollment.delete.mockResolvedValue(enrollment);

    const result =
      await classService.removeStudent(
        10,
        3,
        lecturer
      );

    expect(result).toEqual(enrollment);

    expect(prisma.attendanceSession.count)
      .toHaveBeenCalledWith({
        where: {
          classId: 10
        }
      });

    expect(prisma.enrollment.delete)
      .toHaveBeenCalledWith({
        where: {
          studentId_classId: {
            studentId: 3,
            classId: 10
          }
        }
      });

    expect(prisma.$transaction)
      .toHaveBeenCalledWith(
        expect.any(Function),
        {
          isolationLevel: "Serializable"
        }
      );
  });

  test("should prevent removal after attendance sessions exist", async () => {
    prisma.attendanceSession.count.mockResolvedValue(2);

    await expect(
      classService.removeStudent(10, 3, admin)
    ).rejects.toMatchObject({
      statusCode: 409,
      message:
        "Cannot remove students after attendance sessions have been created"
    });

    expect(prisma.enrollment.delete)
      .not.toHaveBeenCalled();
  });

  test("should reject unauthorized student removal", async () => {
    await expect(
      classService.removeStudent(
        10,
        3,
        otherLecturer
      )
    ).rejects.toMatchObject({
      statusCode: 403
    });

    expect(prisma.$transaction)
      .not.toHaveBeenCalled();

    expect(prisma.enrollment.delete)
      .not.toHaveBeenCalled();
  });
});
