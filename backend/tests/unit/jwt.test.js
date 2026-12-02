
const jwt = require("jsonwebtoken");

const {
  generateAccessToken,
  verifyAccessToken
} = require("../../src/utils/jwt");

describe("JWT Utilities", () => {
  const user = {
    id: 1,
    role: "ADMIN"
  };

  test("should generate an access token", () => {
    const token = generateAccessToken(user);

    expect(typeof token).toBe("string");

    expect(token.split(".")).toHaveLength(3);
  });

  test("should verify a valid access token", () => {
    const token = generateAccessToken(user);

    const decoded = verifyAccessToken(token);

    expect(decoded.sub).toBe("1");

    expect(decoded.role).toBe("ADMIN");
  });

  test("should reject an invalid token", () => {
    expect(() => {
      verifyAccessToken("invalid-token");
    }).toThrow();
  });

  test("should reject a token with wrong signature", () => {
    const token = jwt.sign(
      {
        sub: "1",
        role: "ADMIN"
      },
      "another-secret",
      {
        algorithm: "HS256",
        issuer: "qr-attendance-api",
        audience: "qr-attendance-web"
      }
    );

    expect(() => {
      verifyAccessToken(token);
    }).toThrow();
  });

  test("should reject an expired token", () => {
    const token = jwt.sign(
      {
        sub: "1",
        role: "ADMIN"
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: -1,
        issuer: "qr-attendance-api",
        audience: "qr-attendance-web"
      }
    );

    expect(() => {
      verifyAccessToken(token);
    }).toThrow("jwt expired");
  });
});
