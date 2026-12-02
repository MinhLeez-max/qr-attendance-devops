
jest.mock(
  "../../src/services/qrClient.service",
  () => ({
    generateQR: jest.fn(),
    verifyQR: jest.fn()
  })
);

const request = require("supertest");

const app = require("../../src/app");

const qrClient = require(
  "../../src/services/qrClient.service"
);

const {
  prisma,
  connectTestDatabase,
  resetDatabase,
  disconnectTestDatabase
} = require("./helpers/database");

const {
  createFixtures
} = require("./helpers/fixtures");

const {
  loginAs
} = require("./helpers/auth");

describe("Attendance Integration", () => {
  let fixtures;

  beforeAll(async () => {
    await connectTestDatabase();
  });

  beforeEach(async () => {
    jest.resetAllMocks();

    await resetDatabase();

    fixtures = await createFixtures();

    qrClient.verifyQR.mockResolvedValue({
      valid: true,
      sessionId: fixtures.session.id,
      classId: fixtures.classroom.id,
      expiresAt: new Date(
        Date.now() + 60000
      ).toISOString()
    });
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  async function checkIn(token) {
    return request(app)
      .post("/api/attendance/check-in")
      .set("Authorization", `Bearer ${token}`)
      .send({
        token: "integration-test-qr-token"
      });
  }

  test("should save attendance to PostgreSQL", async () => {
    const token = await loginAs(
      fixtures.student
    );

    const response = await checkIn(token);

    expect(response.status).toBe(201);

    const record =
      await prisma.attendanceRecord.findFirst({
        where: {
          studentId: fixtures.student.id,
          sessionId: fixtures.session.id
        }
      });

    expect(record).not.toBeNull();

    expect(record.studentId)
      .toBe(fixtures.student.id);
  });

  test("should reject duplicate attendance", async () => {
    const token = await loginAs(
      fixtures.student
    );

    const first = await checkIn(token);

    const second = await checkIn(token);

    expect(first.status).toBe(201);

    expect(second.status).toBe(409);

    const count =
      await prisma.attendanceRecord.count({
        where: {
          studentId: fixtures.student.id,
          sessionId: fixtures.session.id
        }
      });

    expect(count).toBe(1);
  });

  test("should reject unenrolled student", async () => {
    const token = await loginAs(
      fixtures.outsider
    );

    const response = await checkIn(token);

    expect(response.status).toBe(403);

    expect(
      await prisma.attendanceRecord.count()
    ).toBe(0);
  });

  test("should reject closed session", async () => {
    await prisma.attendanceSession.update({
      where: {
        id: fixtures.session.id
      },

      data: {
        status: "CLOSED",
        endTime: new Date()
      }
    });

    const token = await loginAs(
      fixtures.student
    );

    const response = await checkIn(token);

    expect(response.status).toBe(409);

    expect(
      await prisma.attendanceRecord.count()
    ).toBe(0);
  });

  test("should reject expired QR", async () => {
    qrClient.verifyQR.mockResolvedValue({
      valid: true,
      sessionId: fixtures.session.id,
      classId: fixtures.classroom.id,
      expiresAt: new Date(
        Date.now() - 1000
      ).toISOString()
    });

    const token = await loginAs(
      fixtures.student
    );

    const response = await checkIn(token);

    expect(response.status).toBe(400);

    expect(
      await prisma.attendanceRecord.count()
    ).toBe(0);
  });

  test("should prevent concurrent duplicate check-ins", async () => {
    const token = await loginAs(
      fixtures.student
    );

    const responses = await Promise.all(
      Array.from(
        { length: 10 },
        () => checkIn(token)
      )
    );

    const successful = responses.filter(
      (response) => response.status === 201
    );

    const conflicts = responses.filter(
      (response) => response.status === 409
    );

    expect(successful).toHaveLength(1);

    expect(conflicts).toHaveLength(9);

    const count =
      await prisma.attendanceRecord.count({
        where: {
          studentId: fixtures.student.id,
          sessionId: fixtures.session.id
        }
      });

    expect(count).toBe(1);
  });

  test("lecturer should close attendance session", async () => {
    const token = await loginAs(
      fixtures.lecturer
    );

    const response = await request(app)
      .patch(
        `/api/attendance/sessions/${fixtures.session.id}/close`
      )
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    const session =
      await prisma.attendanceSession.findUnique({
        where: {
          id: fixtures.session.id
        }
      });

    expect(session.status).toBe("CLOSED");

    expect(session.endTime).not.toBeNull();
  });

  test("student should see attendance history", async () => {
    const token = await loginAs(
      fixtures.student
    );

    const checkedIn = await checkIn(token);

    expect(checkedIn.status).toBe(201);

    const response = await request(app)
      .get("/api/attendance/history")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    expect(response.body.data.items)
      .toHaveLength(1);

    expect(response.body.data.items[0].sessionId)
      .toBe(fixtures.session.id);
  });

  test("lecturer should see attendance statistics", async () => {
    const studentToken = await loginAs(
      fixtures.student
    );

    const checkedIn = await checkIn(studentToken);

    expect(checkedIn.status).toBe(201);

    const lecturerToken = await loginAs(
      fixtures.lecturer
    );

    const response = await request(app)
      .get(
        `/api/attendance/sessions/${fixtures.session.id}/records`
      )
      .set(
        "Authorization",
        `Bearer ${lecturerToken}`
      );

    expect(response.status).toBe(200);

    expect(
      response.body.data.statistics.totalStudents
    ).toBe(1);

    expect(
      response.body.data.statistics.present
    ).toBe(1);

    expect(
      response.body.data.statistics.attendanceRate
    ).toBe(100);
  });
});
