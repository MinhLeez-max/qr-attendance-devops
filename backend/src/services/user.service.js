
const prisma = require("../config/prisma");

const userSelect = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  studentCode: true,
  createdAt: true
};

async function getUsers({
  role,
  page = 1,
  limit = 10,
  search = ""
}) {
  const where = {};

  if (role) {
    where.role = role;
  }

  if (search) {
    where.OR = [
      {
        fullName: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        email: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        studentCode: {
          contains: search,
          mode: "insensitive"
        }
      }
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: userSelect,
      skip,
      take: limit,
      orderBy: {
        id: "asc"
      }
    }),

    prisma.user.count({
      where
    })
  ]);

  return {
    items: users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

module.exports = {
  getUsers
};
