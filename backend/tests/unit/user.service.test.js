
jest.mock("../../src/config/prisma", () => ({
  user: {
    findMany: jest.fn(),
    count: jest.fn()
  },
  $transaction: jest.fn()
}));

const prisma = require("../../src/config/prisma");
const userService = require("../../src/services/user.service");

describe("User Service", () => {
  const mockUsers = [
    {
      id: 1,
      fullName: "Test Administrator",
      email: "admin@test.example",
      role: "ADMIN",
      studentCode: null,
      createdAt: new Date("2026-12-01")
    },
    {
      id: 2,
      fullName: "Test Student",
      email: "student@test.example",
      role: "STUDENT",
      studentCode: "SV001",
      createdAt: new Date("2026-12-01")
    }
  ];

  function mockDatabase(users, total) {
    prisma.user.findMany.mockResolvedValue(users);
    prisma.user.count.mockResolvedValue(total);
  }

  beforeEach(() => {
    jest.resetAllMocks();

    prisma.$transaction.mockImplementation(
      (queries) => Promise.all(queries)
    );

    mockDatabase(mockUsers, mockUsers.length);
  });

  // Test 1: Lay danh sach nguoi dung mac dinh
  test("should return users with default pagination", async () => {
    const result = await userService.getUsers({});

    expect(result).toEqual({
      items: mockUsers,
      pagination: {
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1
      }
    });

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {},
        skip: 0,
        take: 10
      })
    );

    expect(prisma.user.count).toHaveBeenCalledWith({
      where: {}
    });

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });

  // Test 2: Loc theo vai tro
  test("should filter users by role", async () => {
    mockDatabase([mockUsers[1]], 1);

    const result = await userService.getUsers({
      role: "STUDENT"
    });

    expect(result.items).toEqual([mockUsers[1]]);

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          role: "STUDENT"
        }
      })
    );

    expect(prisma.user.count).toHaveBeenCalledWith({
      where: {
        role: "STUDENT"
      }
    });
  });

  // Test 3: Tim kiem nguoi dung
  test("should search users by name, email or student code", async () => {
    mockDatabase([mockUsers[1]], 1);

    const result = await userService.getUsers({
      search: "student"
    });

    const expectedWhere = {
      OR: [
        {
          fullName: {
            contains: "student",
            mode: "insensitive"
          }
        },
        {
          email: {
            contains: "student",
            mode: "insensitive"
          }
        },
        {
          studentCode: {
            contains: "student",
            mode: "insensitive"
          }
        }
      ]
    };

    expect(result.items).toHaveLength(1);

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expectedWhere
      })
    );

    expect(prisma.user.count).toHaveBeenCalledWith({
      where: expectedWhere
    });
  });

  // Test 4: Phan trang
  test("should calculate pagination correctly", async () => {
    mockDatabase(mockUsers, 25);

    const result = await userService.getUsers({
      page: 2,
      limit: 5
    });

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 5,
        take: 5
      })
    );

    expect(result.pagination).toEqual({
      page: 2,
      limit: 5,
      total: 25,
      totalPages: 5
    });
  });

  // Test 5: Ket hop role va search
  test("should combine role and search filters", async () => {
    mockDatabase([mockUsers[1]], 1);

    const result = await userService.getUsers({
      role: "STUDENT",
      search: "SV001"
    });

    const expectedWhere = {
      role: "STUDENT",
      OR: [
        {
          fullName: {
            contains: "SV001",
            mode: "insensitive"
          }
        },
        {
          email: {
            contains: "SV001",
            mode: "insensitive"
          }
        },
        {
          studentCode: {
            contains: "SV001",
            mode: "insensitive"
          }
        }
      ]
    };

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expectedWhere
      })
    );

    expect(prisma.user.count).toHaveBeenCalledWith({
      where: expectedWhere
    });

    expect(result.items).toHaveLength(1);
  });

  // Test 6: Khong co ket qua
  test("should return an empty result when no users exist", async () => {
    mockDatabase([], 0);

    const result = await userService.getUsers({
      search: "unknown-user"
    });

    expect(result).toEqual({
      items: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
      }
    });
  });

  // Test 7: Loi database
  test("should propagate database errors", async () => {
    prisma.user.findMany.mockRejectedValue(
      new Error("Database unavailable")
    );

    await expect(
      userService.getUsers({})
    ).rejects.toThrow("Database unavailable");
  });

  // Test 8: Khong truy van mat khau
  test("should select only safe user fields", async () => {
    const result = await userService.getUsers({});

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          studentCode: true,
          createdAt: true
        }
      })
    );

    const query = prisma.user.findMany.mock.calls[0][0];

    expect(query.select).not.toHaveProperty(
      "passwordHash"
    );

    for (const user of result.items) {
      expect(user).not.toHaveProperty("passwordHash");
    }
  });

  // Test 9: Lam tron tong so trang
  test("should round total pages up", async () => {
    mockDatabase(mockUsers, 21);

    const result = await userService.getUsers({
      page: 1,
      limit: 10
    });

    expect(result.pagination.totalPages).toBe(3);
  });

  // Test 10: Sap xep theo ID tang dan
  test("should request users ordered by ascending ID", async () => {
    await userService.getUsers({});

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: {
          id: "asc"
        }
      })
    );
  });
});
