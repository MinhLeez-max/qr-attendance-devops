
import {
  describe,
  test,
  expect,
  beforeEach,
} from "vitest";

import {
  checkIn,
  getAttendanceHistory,
} from "../../api/attendance.api";

import {
  mockAccessToken,
} from "../mocks/handlers";

describe("Attendance API", () => {
  beforeEach(() => {
    localStorage.setItem(
      "accessToken",
      mockAccessToken,
    );
  });

  // Test 1: Điểm danh thành công
  test("should check in successfully", async () => {
    const result = await checkIn({
      token: "valid-qr-token",
    });

    expect(result.id).toBe(1);
    expect(result.sessionId).toBe(10);
    expect(result.studentId).toBe(1);
  });

  // Test 2: Mã QR hết hạn
  test("should reject expired QR token", async () => {
    await expect(
      checkIn({
        token: "expired-qr-token",
      }),
    ).rejects.toMatchObject({
      response: {
        status: 400,
        data: {
          message: "QR code has expired",
        },
      },
    });
  });

  // Test 3: Điểm danh trùng lặp
  test("should reject duplicate check-in", async () => {
    await expect(
      checkIn({
        token: "duplicate-qr-token",
      }),
    ).rejects.toMatchObject({
      response: {
        status: 409,
        data: {
          message: "Already checked in",
        },
      },
    });
  });

  // Test 4: Mã QR không hợp lệ
  test("should reject invalid QR token", async () => {
    await expect(
      checkIn({
        token: "invalid-qr-token",
      }),
    ).rejects.toMatchObject({
      response: {
        status: 400,
        data: {
          message: "Invalid QR code",
        },
      },
    });
  });

  // Test 5: Lấy lịch sử điểm danh
  test("should fetch attendance history", async () => {
    const result = await getAttendanceHistory({
      page: 1,
      limit: 10,
    });

    expect(result.items).toHaveLength(1);

    expect(result.items[0]).toMatchObject({
      id: 1,
      sessionId: 10,
      studentId: 1,
    });

    expect(result.items[0].session.title).toBe(
      "DevOps Test Session",
    );

    expect(result.pagination).toMatchObject({
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });
  });

  // Test 6: Điểm danh khi chưa đăng nhập
  test("should reject unauthenticated check-in", async () => {
    localStorage.removeItem("accessToken");

    await expect(
      checkIn({
        token: "valid-qr-token",
      }),
    ).rejects.toMatchObject({
      response: {
        status: 401,
        data: {
          message: "Unauthorized",
        },
      },
    });
  });
});
