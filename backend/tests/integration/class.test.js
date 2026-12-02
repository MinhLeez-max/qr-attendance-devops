
const request = require("supertest");

const app = require("../../src/app");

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

describe("Classroom Integration", () => {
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

  test("admin should create a classroom", async () => {
    const token = await loginAs(
      fixtures.admin
    );

    const response = await request(app)
      .post("/api/classes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        classCode: "TESTNEW01",
        className: "New Test Classroom",
        lecturerId: fixtures.lecturer.id
      });

    expect(response.status).toBe(201);

    const classroom = await prisma.class.findUnique({
      where: {
        classCode: "TESTNEW01"
      }
    });

    expect(classroom).not.toBeNull();
  });

  test("student should not create classroom", async () => {
    const token = await loginAs(
      fixtures.student
    );

    const response = await request(app)
      .post("/api/classes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        classCode: "DENIED01",
        className: "Denied Classroom",
        lecturerId: fixtures.lecturer.id
      });

    expect(response.status).toBe(403);
  });

  test("lecturer should see assigned classroom", async () => {
    const token = await loginAs(
      fixtures.lecturer
    );

    const response = await request(app)
      .get("/api/classes")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    expect(response.body.data.items)
      .toHaveLength(1);

    expect(response.body.data.items[0].id)
      .toBe(fixtures.classroom.id);
  });

  test("student should see enrolled classroom", async () => {
    const token = await loginAs(
      fixtures.student
    );

    const response = await request(app)
      .get("/api/classes")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    expect(response.body.data.items)
      .toHaveLength(1);
  });

  test("unenrolled student should see no classroom", async () => {
    const token = await loginAs(
      fixtures.outsider
    );

    const response = await request(app)
      .get("/api/classes")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    expect(response.body.data.items)
      .toHaveLength(0);
  });

  test("admin should enroll a student", async () => {
    const token = await loginAs(
      fixtures.admin
    );

    const response = await request(app)
      .post(
        `/api/classes/${fixtures.classroom.id}/students`
      )
      .set("Authorization", `Bearer ${token}`)
      .send({
        studentId: fixtures.outsider.id
      });

    expect(response.status).toBe(201);

    const count = await prisma.enrollment.count({
      where: {
        classId: fixtures.classroom.id,
        studentId: fixtures.outsider.id
      }
    });

    expect(count).toBe(1);
  });

  test("should reject duplicate enrollment", async () => {
    const token = await loginAs(
      fixtures.admin
    );

    const response = await request(app)
      .post(
        `/api/classes/${fixtures.classroom.id}/students`
      )
      .set("Authorization", `Bearer ${token}`)
      .send({
        studentId: fixtures.student.id
      });

    expect(response.status).toBe(409);
  });
});
