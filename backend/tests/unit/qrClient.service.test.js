
jest.mock("../../src/config/env", () => ({
  QR_SERVICE_URL: "http://localhost:3001/",
  QR_INTERNAL_API_KEY: "test-internal-api-key-for-unit-testing"
}));

const env = require("../../src/config/env");

const qrClient = require(
  "../../src/services/qrClient.service"
);

describe("QR Client Service", () => {
  let fetchMock;

  const qrData = {
    token: "mock-generated-qr-token",
    qrImage: "data:image/png;base64,mock-image",
    sessionId: 1,
    classId: 2,
    expiresIn: 60,
    expiresAt: "2026-12-02T10:01:00.000Z"
  };

  const verifiedData = {
    valid: true,
    sessionId: 1,
    classId: 2,
    expiresAt: "2026-12-02T10:01:00.000Z"
  };

  function mockResponse(status, body) {
    fetchMock.mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      json: jest.fn().mockResolvedValue(body)
    });
  }

  beforeEach(() => {
    fetchMock = jest.spyOn(globalThis, "fetch");

    mockResponse(200, {
      success: true,
      data: qrData
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // Test 1: Generate QR successfully
  test("should generate a QR code successfully", async () => {
    const result = await qrClient.generateQR(1, 2);

    expect(result).toEqual(qrData);

    expect(result.token).toBe(
      "mock-generated-qr-token"
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  // Test 2: Verify QR successfully
  test("should verify a QR token successfully", async () => {
    mockResponse(200, {
      success: true,
      data: verifiedData
    });

    const result = await qrClient.verifyQR(
      "mock-qr-token"
    );

    expect(result).toEqual(verifiedData);

    expect(result.valid).toBe(true);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/api/qr/verify",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          token: "mock-qr-token"
        })
      })
    );
  });

  // Test 3: Validate URL, method and body
  test("should send a POST request to the correct endpoint", async () => {
    await qrClient.generateQR(1, 2);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/api/qr/generate",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          sessionId: 1,
          classId: 2
        })
      })
    );
  });

  // Test 4: Validate request headers
  test("should include the internal API key and content type", async () => {
    await qrClient.generateQR(1, 2);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: {
          "Content-Type": "application/json",
          "x-internal-api-key":
            env.QR_INTERNAL_API_KEY
        }
      })
    );
  });

  // Test 5: Validate timeout configuration
  test("should configure a 5000ms request timeout", async () => {
    const timeoutSpy = jest.spyOn(
      AbortSignal,
      "timeout"
    );

    await qrClient.generateQR(1, 2);

    expect(timeoutSpy).toHaveBeenCalledWith(
      5000
    );

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        signal: expect.any(AbortSignal)
      })
    );
  });

  // Test 6: Network error
  test("should return 503 when QR Service is unavailable", async () => {
    fetchMock.mockRejectedValue(
      new TypeError("fetch failed")
    );

    await expect(
      qrClient.generateQR(1, 2)
    ).rejects.toMatchObject({
      statusCode: 503,
      message: "QR Service is unavailable"
    });
  });

  // Test 7: Request timeout
  test("should return 503 when the request times out", async () => {
    const timeoutError = Object.assign(
      new Error("Request timed out"),
      {
        name: "TimeoutError"
      }
    );

    fetchMock.mockRejectedValue(timeoutError);

    await expect(
      qrClient.verifyQR("mock-token")
    ).rejects.toMatchObject({
      statusCode: 503,
      message: "QR Service is unavailable"
    });
  });

  // Test 8: Invalid JSON response
  test("should return 502 when response JSON is invalid", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockRejectedValue(
        new SyntaxError("Invalid JSON")
      )
    });

    await expect(
      qrClient.generateQR(1, 2)
    ).rejects.toMatchObject({
      statusCode: 502,
      message: "Invalid response from QR Service"
    });
  });

  // Test 9: Expired QR token
  test("should preserve the error message from a 400 response", async () => {
    mockResponse(400, {
      success: false,
      message: "QR code has expired"
    });

    await expect(
      qrClient.verifyQR("expired-token")
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "QR code has expired"
    });
  });

  // Test 10: Missing error message
  test("should use the default message for a 400 response", async () => {
    mockResponse(400, {
      success: false
    });

    await expect(
      qrClient.verifyQR("invalid-token")
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "Invalid QR request"
    });
  });

  // Test 11: QR Service internal error
  test("should return 502 for a QR Service internal error", async () => {
    mockResponse(500, {
      success: false,
      message: "Internal Server Error"
    });

    await expect(
      qrClient.generateQR(1, 2)
    ).rejects.toMatchObject({
      statusCode: 502,
      message: "QR Service request failed"
    });
  });

  // Test 12: Internal authentication error
  test("should return 502 when the internal API key is rejected", async () => {
    mockResponse(401, {
      success: false,
      message: "Unauthorized"
    });

    await expect(
      qrClient.generateQR(1, 2)
    ).rejects.toMatchObject({
      statusCode: 502,
      message: "QR Service request failed"
    });
  });

  // Test 13: Invalid success flag
  test("should reject a response with success false", async () => {
    mockResponse(200, {
      success: false,
      data: qrData
    });

    await expect(
      qrClient.generateQR(1, 2)
    ).rejects.toMatchObject({
      statusCode: 502,
      message: "Invalid QR Service response"
    });
  });

  // Test 14: Missing response data
  test("should reject a successful response without data", async () => {
    mockResponse(200, {
      success: true
    });

    await expect(
      qrClient.generateQR(1, 2)
    ).rejects.toMatchObject({
      statusCode: 502,
      message: "Invalid QR Service response"
    });
  });
});
