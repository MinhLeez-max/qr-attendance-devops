
const prisma = require("../config/prisma");

const AppError = require("../utils/AppError");

const {
  verifyAccessToken
} = require("../utils/jwt");

async function authenticate(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new AppError(
        "Authentication required",
        401
      );
    }

    const match = authorization.match(
      /^Bearer\s+(\S+)$/i
    );

    if (!match) {
      throw new AppError(
        "Invalid authorization format",
        401
      );
    }

    const token = match[1];

    let decoded;

    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw new AppError(
        "Invalid or expired access token",
        401
      );
    }

    const userId = Number(decoded.sub);

    if (
      !Number.isSafeInteger(userId) ||
      userId <= 0
    ) {
      throw new AppError(
        "Invalid access token",
        401
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        studentCode: true
      }
    });

    if (!user) {
      throw new AppError(
        "User no longer exists",
        401
      );
    }

    req.user = user;

    next();

  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;
