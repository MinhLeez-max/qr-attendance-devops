
export const mockLecturer = {
  id: 2,
  fullName: "Test Lecturer",
  email: "lecturer@test.example",
  role: "LECTURER" as const,
  studentCode: null,
  createdAt: "2026-12-01T03:00:00.000Z",
};

export const mockStudent = {
  id: 3,
  fullName: "Test Student",
  email: "student3@test.example",
  role: "STUDENT" as const,
  studentCode: "SV003",
  createdAt: "2026-12-01T03:00:00.000Z",
};

export const mockClassroom = {
  id: 10,
  classCode: "DEVOPS01",
  className: "DevOps Fundamentals",
  lecturerId: 2,
  lecturer: mockLecturer,
  createdAt: "2026-12-01T03:00:00.000Z",
  updatedAt: "2026-12-01T03:00:00.000Z",

  _count: {
    enrollments: 1,
    sessions: 0,
  },
};

export const mockEnrollment = {
  id: 1,
  classId: 10,
  studentId: 3,
  enrolledAt: "2026-12-01T03:00:00.000Z",
  student: mockStudent,
};

export function paginate<T>(
  items: T[],
  page = 1,
  limit = 10,
) {
  return {
    items,
    pagination: {
      page,
      limit,
      total: items.length,
      totalPages: Math.ceil(items.length / limit),
    },
  };
}
