
const jwt = require("jsonwebtoken");
const env = require("../config/env");

const TOKEN_ISSUER = "qr-attendance-api";
const TOKEN_AUDIENCE = "qr-attendance-web";

function generateAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      role: user.role
    },
    env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: env.JWT_EXPIRES_IN,
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE
    }
  );
}

function verifyAccessToken(token) {
  return jwt.verify(
    token,
    env.JWT_SECRET,
    {
      algorithms: ["HS256"],
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE
    }
  );
}

module.exports = {
  generateAccessToken,
  verifyAccessToken
};
