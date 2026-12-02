
const prisma = require(
  "../../../src/config/prisma"
);

function assertTestDatabase() {
  const url = new URL(
    process.env.DATABASE_URL
  );

  if (
    process.env.NODE_ENV !== "test" ||
    url.hostname !== "127.0.0.1" ||
    url.port !== "5434" ||
    url.pathname !== "/qr_attendance_test" ||
    url.username !== "attendance_test"
  ) {
    throw new Error(
      "Unsafe database configuration. Test aborted."
    );
  }
}

async function connectTestDatabase() {
  assertTestDatabase();

  await prisma.$connect();

  const result = await prisma.$queryRaw`
    SELECT current_database() AS database,
           current_user AS username
  `;

  if (
    result[0].database !== "qr_attendance_test" ||
    result[0].username !== "attendance_test"
  ) {
    throw new Error(
      "Connected to an unexpected database"
    );
  }
}

async function resetDatabase() {
  assertTestDatabase();

  await prisma.$transaction([
    prisma.attendanceRecord.deleteMany(),

    prisma.attendanceSession.deleteMany(),

    prisma.enrollment.deleteMany(),

    prisma.class.deleteMany(),

    prisma.user.deleteMany()
  ]);
}

async function disconnectTestDatabase() {
  await prisma.$disconnect();
}

module.exports = {
  prisma,
  connectTestDatabase,
  resetDatabase,
  disconnectTestDatabase
};
