
const {
  prisma,
  connectTestDatabase,
  resetDatabase,
  disconnectTestDatabase
} = require("./helpers/database");

const {
  createFixtures
} = require("./helpers/fixtures");

describe("PostgreSQL Integration", () => {
  let fixtures;

  beforeAll(async () => {
    await connectTestDatabase();
  });

  beforeEach(async () => {
    await resetDatabase();

    fixtures = await createFixtures();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  test("should connect to test database", async () => {
    const result = await prisma.$queryRaw`
      SELECT current_database() AS database
    `;

    expect(result[0].database)
      .toBe("qr_attendance_test");
  });

  test("should create test users", async () => {
    const count = await prisma.user.count();

    expect(count).toBe(4);
  });

  test("should enforce unique email", async () => {
    await expect(
      prisma.user.create({
        data: {
          fullName: "Duplicate User",
          email: fixtures.student.email,
          passwordHash: "test-hash",
          role: "STUDENT"
        }
      })
    ).rejects.toMatchObject({
      code: "P2002"
    });
  });

  test("should enforce unique enrollment", async () => {
    await expect(
      prisma.enrollment.create({
        data: {
          studentId: fixtures.student.id,
          classId: fixtures.classroom.id
        }
      })
    ).rejects.toMatchObject({
      code: "P2002"
    });
  });

  test("should enforce foreign key constraints", async () => {
    await expect(
      prisma.enrollment.create({
        data: {
          studentId: 2147483647,
          classId: fixtures.classroom.id
        }
      })
    ).rejects.toMatchObject({
      code: "P2003"
    });
  });

  test("should enforce unique attendance record", async () => {
    const data = {
      studentId: fixtures.student.id,
      sessionId: fixtures.session.id
    };

    await prisma.attendanceRecord.create({
      data
    });

    await expect(
      prisma.attendanceRecord.create({
        data
      })
    ).rejects.toMatchObject({
      code: "P2002"
    });
  });

  test("should rollback failed transactions", async () => {
    const before = await prisma.user.count();

    await expect(
      prisma.$transaction(async (tx) => {
        await tx.user.create({
          data: {
            fullName: "Rollback User",
            email: "rollback@test.example",
            passwordHash: "test-hash",
            role: "STUDENT"
          }
        });

        throw new Error("Rollback test");
      })
    ).rejects.toThrow("Rollback test");

    const after = await prisma.user.count();

    expect(after).toBe(before);
  });
});
