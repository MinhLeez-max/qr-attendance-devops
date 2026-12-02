
const request = require("supertest");

const jwt = require("jsonwebtoken");

const app = require("../../src/app");

const API_KEY = process.env.INTERNAL_API_KEY;

describe("QR Generate API", () => {
  test("should generate QR successfully", async () => {
    const response = await request(app)
      .post("/api/qr/generate")
      .set("x-internal-api-key", API_KEY)
      .send({
        sessionId: 1,
        classId: 2
      });

    expect(response.status).toBe(200);

    expect(response.body.success).toBe(true);

    expect(response.body.data.token)
      .toBeDefined();

    expect(response.body.data.qrImage)
      .toMatch(/^data:image\/png;base64,/);

    expect(response.body.data.sessionId)
      .toBe(1);

    expect(response.body.data.classId)
      .toBe(2);
  });

  test("should reject missing API key", async () => {
    const response = await request(app)
      .post("/api/qr/generate")
      .send({
        sessionId: 1,
        classId: 2
      });

    expect(response.status).toBe(401);
  });

  test("should reject incorrect API key", async () => {
    const response = await request(app)
      .post("/api/qr/generate")
      .set("x-internal-api-key", "wrong-key")
      .send({
        sessionId: 1,
        classId: 2
      });

    expect(response.status).toBe(401);
  });

  test("should reject missing session ID", async () => {
    const response = await request(app)
      .post("/api/qr/generate")
      .set("x-internal-api-key", API_KEY)
      .send({
        classId: 2
      });

    expect(response.status).toBe(400);
  });

  test("should reject missing class ID", async () => {
    const response = await request(app)
      .post("/api/qr/generate")
      .set("x-internal-api-key", API_KEY)
      .send({
        sessionId: 1
      });

    expect(response.status).toBe(400);
  });

  test("should reject negative IDs", async () => {
    const response = await request(app)
      .post("/api/qr/generate")
      .set("x-internal-api-key", API_KEY)
      .send({
        sessionId: -1,
        classId: 2
      });

    expect(response.status).toBe(400);
  });

  test("should reject string IDs", async () => {
    const response = await request(app)
      .post("/api/qr/generate")
      .set("x-internal-api-key", API_KEY)
      .send({
        sessionId: "1",
        classId: "2"
      });

    expect(response.status).toBe(400);
  });

  test("should reject non-integer IDs", async () => {
    const response = await request(app)
      .post("/api/qr/generate")
      .set("x-internal-api-key", API_KEY)
      .send({
        sessionId: 1.5,
        classId: 2
      });

    expect(response.status).toBe(400);
  });
});

describe("QR Verify API", () => {
  let validToken;

  beforeAll(async () => {
    const response = await request(app)
      .post("/api/qr/generate")
      .set("x-internal-api-key", API_KEY)
      .send({
        sessionId: 1,
        classId: 2
      });

    expect(response.status).toBe(200);

    validToken = response.body.data.token;
  });

  test("should verify a valid QR token", async () => {
    const response = await request(app)
      .post("/api/qr/verify")
      .set("x-internal-api-key", API_KEY)
      .send({
        token: validToken
      });

    expect(response.status).toBe(200);

    expect(response.body.data.valid).toBe(true);

    expect(response.body.data.sessionId).toBe(1);

    expect(response.body.data.classId).toBe(2);
  });

  test("should reject an invalid QR token", async () => {
    const response = await request(app)
      .post("/api/qr/verify")
      .set("x-internal-api-key", API_KEY)
      .send({
        token: "invalid-token"
      });

    expect(response.status).toBe(400);
  });

  test("should reject an expired QR token", async () => {
    const expiredToken = jwt.sign(
      {
        sessionId: 1,
        classId: 2,
        type: "ATTENDANCE_QR"
      },
      process.env.QR_TOKEN_SECRET,
      {
        algorithm: "HS256",
        issuer: "qr-attendance-qr-service",
        audience: "qr-attendance-api",
        expiresIn: -1
      }
    );

    const response = await request(app)
      .post("/api/qr/verify")
      .set("x-internal-api-key", API_KEY)
      .send({
        token: expiredToken
      });

    expect(response.status).toBe(400);
  });

  test("should reject missing token", async () => {
    const response = await request(app)
      .post("/api/qr/verify")
      .set("x-internal-api-key", API_KEY)
      .send({});

    expect(response.status).toBe(400);
  });

  test("should reject empty token", async () => {
    const response = await request(app)
      .post("/api/qr/verify")
      .set("x-internal-api-key", API_KEY)
      .send({
        token: ""
      });

    expect(response.status).toBe(400);
  });

  test("should reject oversized token", async () => {
    const response = await request(app)
      .post("/api/qr/verify")
      .set("x-internal-api-key", API_KEY)
      .send({
        token: "a".repeat(4097)
      });

    expect(response.status).toBe(400);
  });

  test("should reject missing API key", async () => {
    const response = await request(app)
      .post("/api/qr/verify")
      .send({
        token: validToken
      });

    expect(response.status).toBe(401);
  });

  test("should reject incorrect API key", async () => {
    const response = await request(app)
      .post("/api/qr/verify")
      .set("x-internal-api-key", "wrong-key")
      .send({
        token: validToken
      });

    expect(response.status).toBe(401);
  });
});
