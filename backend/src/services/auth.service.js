
const bcrypt = require("bcryptjs");

const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const {
  generateAccessToken
} = require("../utils/jwt");

const publicUserSelect = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  studentCode: true,
  createdAt: true
};

const dummyHashPromise = bcrypt.hash(
  "invalid-account-placeholder",
  12
);

async function login(email, password) {
  const user = await prisma.user.findUnique({
    where: {
      email: email.trim().toLowerCase()
    }
  });

  const passwordHash = user
    ? user.passwordHash
    : await dummyHashPromise;

  const isPasswordValid = await bcrypt.compare(
    password,
    passwordHash
  );

  if (!user || !isPasswordValid) {
    throw new AppError(
      "Invalid email or password",
      401
    );
  }

  const accessToken = generateAccessToken(user);

  return {
    accessToken,
    tokenType: "Bearer",
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      studentCode: user.studentCode
    }
  };
}

async function getProfile(userId) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: publicUserSelect
  });

  if (!user) {
    throw new AppError(
      "User not found",
      404
    );
  }

  return user;
}

module.exports = {
  login,
  getProfile
};
