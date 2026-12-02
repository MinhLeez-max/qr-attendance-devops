
const request = require("supertest");

const app = require("../../src/app");

const {
  connectTestDatabase,
  resetDatabase,
  disconnectTestDatabase
} = require("./helpers/database");

const {
  TEST_PASSWORD,
  createFixtures
} = require("./helpers/fixtures");

const {
  loginAs
} = require("./helpers/auth");

describe("Authentication Integration", () => {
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

  test("should login as admin", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: fixtures.admin.email,
        password: TEST_PASSWORD
      });

    expect(response.status).toBe(200);

    expect(response.body.data.accessToken)
      .toBeDefined();

    expect(response.body.data.user.role)
      .toBe("ADMIN");

    expect(response.body.data.user)
      .not.toHaveProperty("passwordHash");
  });

  test("should login as lecturer", async () => {
    const token = await loginAs(
      fixtures.lecturer
    );

    expect(typeof token).toBe("string");
  });

  test("should login as student", async () => {
    const token = await loginAs(
      fixtures.student
    );

    expect(typeof token).toBe("string");
  });

  test("should reject incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: fixtures.admin.email,
        password: "wrong-password"
      });

    expect(response.status).toBe(401);
  });

  test("should reject nonexistent account", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "unknown@test.example",
        password: TEST_PASSWORD
      });

    expect(response.status).toBe(401);
  });

  test("should return authenticated profile", async () => {
    const token = await loginAs(
      fixtures.student
    );

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    expect(response.body.data.id)
      .toBe(fixtures.student.id);

    expect(response.body.data.role)
      .toBe("STUDENT");
  });

  test("should allow admin to list users", async () => {
    const token = await loginAs(
      fixtures.admin
    );

    const response = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    expect(response.body.data.pagination.total)
      .toBe(4);
  });

  test("should deny student access to users", async () => {
    const token = await loginAs(
      fixtures.student
    );

    const response = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
  });
});
