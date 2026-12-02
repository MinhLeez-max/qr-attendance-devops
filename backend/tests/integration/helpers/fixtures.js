
const bcrypt = require("bcryptjs");

const {
  prisma
} = require("./database");

const TEST_PASSWORD = "IntegrationTest@123";

async function createFixtures() {
  const passwordHash = await bcrypt.hash(
    TEST_PASSWORD,
    4
  );

  const admin = await prisma.user.create({
    data: {
      fullName: "Test Administrator",
      email: "admin@test.example",
      passwordHash,
      role: "ADMIN"
    }
  });

  const lecturer = await prisma.user.create({
    data: {
      fullName: "Test Lecturer",
      email: "lecturer@test.example",
      passwordHash,
      role: "LECTURER"
    }
  });

  const student = await prisma.user.create({
    data: {
      fullName: "Test Student",
      email: "student@test.example",
      passwordHash,
      role: "STUDENT",
      studentCode: "TEST001"
    }
  });

  const outsider = await prisma.user.create({
    data: {
      fullName: "Unenrolled Student",
      email: "outsider@test.example",
      passwordHash,
      role: "STUDENT",
      studentCode: "TEST002"
    }
  });

  const classroom = await prisma.class.create({
    data: {
      classCode: "TESTDEVOPS01",
      className: "Integration Test Class",
      lecturerId: lecturer.id
    }
  });

  await prisma.enrollment.create({
    data: {
      studentId: student.id,
      classId: classroom.id
    }
  });

  const session =
    await prisma.attendanceSession.create({
      data: {
        classId: classroom.id,
        title: "Integration Test Session",
        status: "OPEN"
      }
    });

  return {
    admin,
    lecturer,
    student,
    outsider,
    classroom,
    session
  };
}

module.exports = {
  TEST_PASSWORD,
  createFixtures
};
