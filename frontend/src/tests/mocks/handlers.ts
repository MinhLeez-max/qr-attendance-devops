
import { http, HttpResponse } from "msw";

export const mockUser = {
  id: 1,
  fullName: "Test Student",
  email: "student@test.example",
  role: "STUDENT" as const,
  studentCode: "TEST001",
};

export const mockAccessToken =
  "test-access-token";

export const mockAttendanceRecord = {
  id: 1,
  sessionId: 10,
  studentId: 1,
  checkedAt: "2026-12-02T03:00:00.000Z",

  student: mockUser,

  session: {
    id: 10,
    classId: 2,
    title: "DevOps Test Session",
    status: "OPEN",
    startTime: "2026-12-02T02:50:00.000Z",
    endTime: null,

    class: {
      id: 2,
      classCode: "DEVOPS01",
      className: "DevOps Fundamentals",
    },
  },
};

export const handlers = [
  http.post("*/api/auth/login", async ({ request }) => {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (
      body.email !== mockUser.email ||
      body.password !== "TestPassword@123"
    ) {
      return HttpResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        {
          status: 401,
        },
      );
    }

    return HttpResponse.json({
      success: true,
      message: "Login successful",

      data: {
        accessToken: mockAccessToken,
        tokenType: "Bearer",
        user: mockUser,
      },
    });
  }),

  http.get("*/api/auth/me", ({ request }) => {
    const authorization =
      request.headers.get("Authorization");

    if (
      authorization !== `Bearer ${mockAccessToken}`
    ) {
      return HttpResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    return HttpResponse.json({
      success: true,
      data: mockUser,
    });
  }),

  http.post(
    "*/api/attendance/check-in",
    async ({ request }) => {
      const authorization =
        request.headers.get("Authorization");

      if (
        authorization !== `Bearer ${mockAccessToken}`
      ) {
        return HttpResponse.json(
          {
            success: false,
            message: "Unauthorized",
          },
          { status: 401 },
        );
      }

      const body = (await request.json()) as {
        token?: string;
      };

      if (body.token === "expired-qr-token") {
        return HttpResponse.json(
          {
            success: false,
            message: "QR code has expired",
          },
          { status: 400 },
        );
      }

      if (body.token === "duplicate-qr-token") {
        return HttpResponse.json(
          {
            success: false,
            message: "Already checked in",
          },
          { status: 409 },
        );
      }

      if (body.token !== "valid-qr-token") {
        return HttpResponse.json(
          {
            success: false,
            message: "Invalid QR code",
          },
          { status: 400 },
        );
      }

      return HttpResponse.json(
        {
          success: true,
          message: "Check-in successful",
          data: mockAttendanceRecord,
        },
        { status: 201 },
      );
    },
  ),

  http.get(
    "*/api/attendance/history",
    ({ request }) => {
      const authorization =
        request.headers.get("Authorization");

      if (
        authorization !== `Bearer ${mockAccessToken}`
      ) {
        return HttpResponse.json(
          {
            success: false,
            message: "Unauthorized",
          },
          { status: 401 },
        );
      }

      return HttpResponse.json({
        success: true,

        data: {
          items: [mockAttendanceRecord],

          pagination: {
            page: 1,
            limit: 10,
            total: 1,
            totalPages: 1,
          },
        },
      });
    },
  ),
];
