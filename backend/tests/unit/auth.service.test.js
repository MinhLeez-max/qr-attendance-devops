jest.mock("../../src/config/prisma", () => ({
  user: {
    findUnique: jest.fn()
  }
}));

const bcrypt = require("bcryptjs");
const prisma = require("../../src/config/prisma");
const authService = require("../../src/services/auth.service");

describe("Auth Service", () => {
  let mockUser;

  beforeAll(async () => {
    mockUser = {
      id: 1,
      fullName: "System Administrator",
      email: "admin@example.com",
      role: "ADMIN",
      studentCode: null,

      passwordHash: await bcrypt.hash(
        "Attendance@123",
        4
      )
    };
  });

  beforeEach(() => {
    prisma.user.findUnique.mockReset();
  });

  // Test 1: Đăng nhập thành công
  test("should login successfully", async () => {
    prisma.user.findUnique.mockResolvedValue(
      mockUser
    );

    const result = await authService.login(
      "admin@example.com",
      "Attendance@123"
    );

    expect(result.accessToken).toBeDefined();

    expect(result.user.id).toBe(1);

    expect(result.user.role).toBe("ADMIN");

    expect(result.user).not.toHaveProperty(
      "passwordHash"
    );
  });

  // Test 2: Sai mật khẩu
  test("should reject incorrect password", async () => {
    prisma.user.findUnique.mockResolvedValue(
      mockUser
    );

    await expect(
      authService.login(
        "admin@example.com",
        "wrong-password"
      )
    ).rejects.toMatchObject({
      statusCode: 401
    });
  });

  // Test 3: Tài khoản không tồn tại
  test("should reject nonexistent account", async () => {
    prisma.user.findUnique.mockResolvedValue(
      null
    );

    await expect(
      authService.login(
        "unknown@example.com",
        "Attendance@123"
      )
    ).rejects.toMatchObject({
      statusCode: 401
    });
  });

  // Test 4: Lấy thông tin người dùng
  test("should return user profile", async () => {
    const profile = {
      id: 1,
      fullName: "System Administrator",
      email: "admin@example.com",
      role: "ADMIN",
      studentCode: null
    };

    prisma.user.findUnique.mockResolvedValue(
      profile
    );

    const result = await authService.getProfile(1);

    expect(result.id).toBe(1);

    expect(result.email).toBe(
      "admin@example.com"
    );
  });

  // Test 5: Người dùng không tồn tại
  test("should reject missing user profile", async () => {
    prisma.user.findUnique.mockResolvedValue(
      null
    );

    await expect(
      authService.getProfile(999)
    ).rejects.toMatchObject({
      statusCode: 404
    });
  });
});