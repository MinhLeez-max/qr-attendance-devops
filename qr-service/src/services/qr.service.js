
const jwt = require("jsonwebtoken");
const QRCode = require("qrcode");
const crypto = require("crypto");

const env = require("../config/env");
const AppError = require("../utils/AppError");

const {
  qrGeneratedTotal,
  qrVerificationTotal
} = require("../config/metrics");

const ISSUER = "qr-attendance-qr-service";
const AUDIENCE = "qr-attendance-api";

// ==================== GENERATE QR ====================

async function generateQR({
  sessionId,
  classId
}) {
  const token = jwt.sign(
    {
      sessionId,
      classId,
      type: "ATTENDANCE_QR"
    },

    env.QR_TOKEN_SECRET,

    {
      algorithm: "HS256",
      expiresIn: env.QR_EXPIRATION_SECONDS,
      issuer: ISSUER,
      audience: AUDIENCE,
      jwtid: crypto.randomUUID()
    }
  );

  const decoded = jwt.decode(token);

  const qrImage = await QRCode.toDataURL(
    token,
    {
      width: 320,
      margin: 2,
      errorCorrectionLevel: "M",

      color: {
        dark: "#000000",
        light: "#FFFFFF"
      }
    }
  );

  qrGeneratedTotal.inc();

  return {
    token,
    qrImage,
    sessionId,
    classId,

    expiresIn: env.QR_EXPIRATION_SECONDS,

    expiresAt: new Date(
      decoded.exp * 1000
    ).toISOString()
  };
}

// ==================== VERIFY QR ====================

function verifyQR(token) {
  try {
    const decoded = jwt.verify(
      token,
      env.QR_TOKEN_SECRET,
      {
        algorithms: ["HS256"],
        issuer: ISSUER,
        audience: AUDIENCE
      }
    );

    if (
      decoded.type !== "ATTENDANCE_QR" ||
      !Number.isSafeInteger(decoded.sessionId) ||
      decoded.sessionId <= 0 ||
      !Number.isSafeInteger(decoded.classId) ||
      decoded.classId <= 0 ||
      !Number.isSafeInteger(decoded.exp)
    ) {
      throw new Error("Invalid QR payload");
    }

    qrVerificationTotal.inc({
      result: "valid"
    });

    return {
      valid: true,
      sessionId: decoded.sessionId,
      classId: decoded.classId,
      expiresAt: new Date(
        decoded.exp * 1000
      ).toISOString()
    };

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      qrVerificationTotal.inc({
        result: "expired"
      });

      throw new AppError(
        "QR code has expired",
        400
      );
    }

    qrVerificationTotal.inc({
      result: "invalid"
    });

    throw new AppError(
      "Invalid QR code",
      400
    );
  }
}

module.exports = {
  generateQR,
  verifyQR
};
