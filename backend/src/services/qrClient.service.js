
const env = require("../config/env");

const AppError = require("../utils/AppError");

async function requestQR(path, body) {
  let response;

  try {
    response = await fetch(
      `${env.QR_SERVICE_URL.replace(/\/$/, "")}${path}`,

      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          "x-internal-api-key":
            env.QR_INTERNAL_API_KEY
        },

        body: JSON.stringify(body),

        signal: AbortSignal.timeout(5000)
      }
    );

  } catch {
    throw new AppError(
      "QR Service is unavailable",
      503
    );
  }

  let result;

  try {
    result = await response.json();

  } catch {
    throw new AppError(
      "Invalid response from QR Service",
      502
    );
  }

  if (!response.ok) {
    if (response.status === 400) {
      throw new AppError(
        result.message || "Invalid QR request",
        400
      );
    }

    throw new AppError(
      "QR Service request failed",
      502
    );
  }

  if (!result.success || !result.data) {
    throw new AppError(
      "Invalid QR Service response",
      502
    );
  }

  return result.data;
}

function generateQR(sessionId, classId) {
  return requestQR(
    "/api/qr/generate",
    {
      sessionId,
      classId
    }
  );
}

function verifyQR(token) {
  return requestQR(
    "/api/qr/verify",
    { token }
  );
}

module.exports = {
  generateQR,
  verifyQR
};
