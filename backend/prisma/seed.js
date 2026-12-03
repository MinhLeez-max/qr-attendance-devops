
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  // Prevent demo data in production
  if (process.env.NODE_ENV === "production") {
    throw new Error("Demo seed is disabled in production");
  }

  if (process.env.ALLOW_DEMO_SEED !== "true") {
    throw new Error("Demo seed is not enabled");
  }

  const demoPassword = process.env.DEMO_PASSWORD;

  if (!demoPassword || demoPassword.length < 8) {
    throw new Error("DEMO_PASSWORD must have at least 8 characters");
  }

  console.log("Starting database seed...");

  const studentPasswordHash = await bcrypt.hash(demoPassword, 12);
  const adminPasswordHash = process.env.DEMO_ADMIN_PASSWORD
    ? await bcrypt.hash(process.env.DEMO_ADMIN_PASSWORD, 12)
    : studentPasswordHash;
  const lecturerPasswordHash = process.env.DEMO_LECTURER_PASSWORD
    ? await bcrypt.hash(process.env.DEMO_LECTURER_PASSWORD, 12)
    : studentPasswordHash;

  // ==================== ADMIN ====================

  await prisma.user.upsert({
    where: {
      email: "admin@example.com"
    },
    update: {},
    create: {
      fullName: "System Administrator",
      email: "admin@example.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN"
    }
  });

  // ==================== LECTURER ====================

  const lecturer = await prisma.user.upsert({
    where: {
      email: "lecturer@example.com"
    },
    update: {},
    create: {
      fullName: "Nguyen Van An",
      email: "lecturer@example.com",
      passwordHash: lecturerPasswordHash,
      role: "LECTURER"
    }
  });

  // ==================== STUDENTS ====================

  const studentData = [
    {
      fullName: "Nguyen Van A",
      email: "student1@example.com",
      studentCode: "SV001"
    },
    {
      fullName: "Tran Thi B",
      email: "student2@example.com",
      studentCode: "SV002"
    },
    {
      fullName: "Le Van C",
      email: "student3@example.com",
      studentCode: "SV003"
    },
    {
      fullName: "Pham Thi D",
      email: "student4@example.com",
      studentCode: "SV004"
    },
    {
      fullName: "Hoang Van E",
      email: "student5@example.com",
      studentCode: "SV005"
    }
  ];

  const students = [];

  for (const data of studentData) {
    const student = await prisma.user.upsert({
      where: {
        email: data.email
      },
      update: {},
      create: {
        ...data,
        passwordHash: studentPasswordHash,
        role: "STUDENT"
      }
    });

    students.push(student);
  }

  // ==================== CLASSES ====================

  const classData = [
    {
      classCode: "DEVOPS01",
      className: "DevOps Fundamentals"
    },
    {
      classCode: "WEB01",
      className: "Web Development"
    }
  ];

  for (const data of classData) {
    const classroom = await prisma.class.upsert({
      where: {
        classCode: data.classCode
      },
      update: {},
      create: {
        ...data,
        lecturerId: lecturer.id
      }
    });

    // ==================== ENROLLMENTS ====================

    for (const student of students) {
      await prisma.enrollment.upsert({
        where: {
          studentId_classId: {
            studentId: student.id,
            classId: classroom.id
          }
        },
        update: {},
        create: {
          studentId: student.id,
          classId: classroom.id
        }
      });
    }
  }

  console.log("Database seed completed successfully!");
  console.log("Admin: 1");
  console.log("Lecturer: 1");
  console.log("Students: 5");
  console.log("Classes: 2");
  console.log("Enrollments: 10");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
