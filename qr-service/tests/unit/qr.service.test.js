
const jwt = require("jsonwebtoken");

const {
  generateQR,
  verifyQR
} = require("../../src/services/qr.service");

function createTestToken(
  payload = {},
  options = {},
  secret = process.env.QR_TOKEN_SECRET
) {
  return jwt.sign(
    {
      sessionId: 1,
      classId: 2,
      type: "ATTENDANCE_QR",
      ...payload
    },
    secret,
    {
      algorithm: "HS256",
      issuer: "qr-attendance-qr-service",
      audience: "qr-attendance-api",
      expiresIn: 60,
      ...options
    }
  );
}

describe("QR Service - Generate QR", () => {
  test("should generate a QR token", async () => {
    const result = await generateQR({
      sessionId: 1,
      classId: 2
    });

    expect(typeof result.token).toBe("string");

    expect(result.token.split("."))
      .toHaveLength(3);
  });

  test("should generate a QR image", async () => {
    const result = await generateQR({
      sessionId: 1,
      classId: 2
    });

    expect(result.qrImage).toMatch(
      /^data:image\/png;base64,/
    );
  });

  test("should include session and class IDs", async () => {
    const result = await generateQR({
      sessionId: 10,
      classId: 20
    });

    const decoded = jwt.decode(result.token);

    expect(decoded.sessionId).toBe(10);

    expect(decoded.classId).toBe(20);

    expect(decoded.type).toBe("ATTENDANCE_QR");
  });

  test("should set expiration to 60 seconds", async () => {
    const result = await generateQR({
      sessionId: 1,
      classId: 2
    });

    const decoded = jwt.decode(result.token);

    expect(result.expiresIn).toBe(60);

    expect(decoded.exp - decoded.iat).toBe(60);

    expect(Date.parse(result.expiresAt))
      .toBe(decoded.exp * 1000);
  });

  test("should generate unique tokens", async () => {
    const first = await generateQR({
      sessionId: 1,
      classId: 2
    });

    const second = await generateQR({
      sessionId: 1,
      classId: 2
    });

    expect(first.token).not.toBe(second.token);
  });
});

describe("QR Service - Verify QR", () => {
  test("should verify a generated QR token", async () => {
    const generated = await generateQR({
      sessionId: 1,
      classId: 2
    });

    const result = await verifyQR(
      generated.token
    );

    expect(result.valid).toBe(true);

    expect(result.sessionId).toBe(1);

    expect(result.classId).toBe(2);
  });

  test("should reject an expired token", async () => {
    const token = createTestToken(
      {},
      {
        expiresIn: -1
      }
    );

    await expect(
      Promise.resolve().then(() => verifyQR(token))
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  test("should reject an invalid token", async () => {
    await expect(
      Promise.resolve().then(
        () => verifyQR("invalid-token")
      )
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  test("should reject a wrong signature", async () => {
    const token = createTestToken(
      {},
      {},
      "incorrect-signing-secret"
    );

    await expect(
      Promise.resolve().then(() => verifyQR(token))
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  test("should reject an incorrect issuer", async () => {
    const token = createTestToken(
      {},
      {
        issuer: "fake-issuer"
      }
    );

    await expect(
      Promise.resolve().then(() => verifyQR(token))
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  test("should reject an incorrect audience", async () => {
    const token = createTestToken(
      {},
      {
        audience: "fake-audience"
      }
    );

    await expect(
      Promise.resolve().then(() => verifyQR(token))
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  test("should reject an incorrect token type", async () => {
    const token = createTestToken({
      type: "ACCESS_TOKEN"
    });

    await expect(
      Promise.resolve().then(() => verifyQR(token))
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  test("should reject an invalid session ID", async () => {
    const token = createTestToken({
      sessionId: -1
    });

    await expect(
      Promise.resolve().then(() => verifyQR(token))
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  test("should reject an invalid class ID", async () => {
    const token = createTestToken({
      classId: "invalid"
    });

    await expect(
      Promise.resolve().then(() => verifyQR(token))
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  test("should reject an unsupported algorithm", async () => {
    const token = createTestToken(
      {},
      {
        algorithm: "HS384"
      }
    );

    await expect(
      Promise.resolve().then(() => verifyQR(token))
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });
});
