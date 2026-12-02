
import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { server } from "../mocks/server";

import {
  mockClassroom,
  mockStudent,
  paginate,
} from "../mocks/classroom.fixtures";

import {
  getSessions,
  createSession,
  getSessionById,
  closeSession,
  getSessionRecords,
  generateSessionQR,
} from "../../api/attendance.api";

const BASE_URL = "*/api/attendance";

const mockSession = {
  id: 20,
  classId: 10,
  title: "DevOps Session 1",
  status: "OPEN" as const,
  startTime: "2026-12-02T03:00:00.000Z",
  endTime: null,
  createdAt: "2026-12-02T03:00:00.000Z",
  class: mockClassroom,

  _count: {
    records: 1,
  },
};

const mockClosedSession = {
  ...mockSession,
  status: "CLOSED" as const,
  endTime: "2026-12-02T04:00:00.000Z",
};

const mockQR = {
  token: "mock-session-qr-token",
  qrImage: "data:image/png;base64,mock-image",
  sessionId: 20,
  classId: 10,
  expiresIn: 60,
  expiresAt: "2026-12-02T03:01:00.000Z",
};

const mockAttendanceResult = {
  sessionId: 20,
  sessionStatus: "OPEN" as const,

  statistics: {
    totalStudents: 1,
    present: 1,
    absent: 0,
    pending: 0,
    attendanceRate: 100,
  },

  items: [
    {
      student: mockStudent,
      status: "PRESENT" as const,
      checkedAt: "2026-12-02T03:00:30.000Z",
    },
  ],
};

describe("Attendance Management API", () => {
  // Test 1
  it("should return attendance sessions", async () => {
    const data = paginate([mockSession]);

    server.use(
      http.get(`${BASE_URL}/sessions`, () => {
        return HttpResponse.json({
          success: true,
          data,
        });
      }),
    );

    const result = await getSessions();

    expect(result).toEqual(data);
    expect(result.items).toHaveLength(1);
  });

  // Test 2
  it("should send session filters and pagination", async () => {
    server.use(
      http.get(
        `${BASE_URL}/sessions`,
        ({ request }) => {
          const url = new URL(request.url);

          expect(url.searchParams.get("classId"))
            .toBe("10");

          expect(url.searchParams.get("status"))
            .toBe("OPEN");

          expect(url.searchParams.get("page"))
            .toBe("2");

          expect(url.searchParams.get("limit"))
            .toBe("5");

          return HttpResponse.json({
            success: true,
            data: paginate([], 2, 5),
          });
        },
      ),
    );

    const result = await getSessions({
      classId: 10,
      status: "OPEN",
      page: 2,
      limit: 5,
    });

    expect(result.pagination.page).toBe(2);
    expect(result.pagination.limit).toBe(5);
  });

  // Test 3
  it("should return an empty session list", async () => {
    server.use(
      http.get(`${BASE_URL}/sessions`, () => {
        return HttpResponse.json({
          success: true,
          data: paginate([]),
        });
      }),
    );

    const result = await getSessions();

    expect(result.items).toEqual([]);
    expect(result.pagination.total).toBe(0);
    expect(result.pagination.totalPages).toBe(0);
  });

  // Test 4
  it("should create an attendance session", async () => {
    const formData = {
      classId: 10,
      title: "DevOps Session 1",
    };

    server.use(
      http.post(
        `${BASE_URL}/sessions`,
        async ({ request }) => {
          expect(await request.json())
            .toEqual(formData);

          return HttpResponse.json(
            {
              success: true,
              data: mockSession,
            },
            { status: 201 },
          );
        },
      ),
    );

    const result = await createSession(formData);

    expect(result).toEqual(mockSession);
  });

  // Test 5
  it("should reject duplicate open sessions", async () => {
    server.use(
      http.post(`${BASE_URL}/sessions`, () => {
        return HttpResponse.json(
          {
            success: false,
            message:
              "This class already has an open attendance session",
          },
          { status: 409 },
        );
      }),
    );

    await expect(
      createSession({
        classId: 10,
        title: "Duplicate Session",
      }),
    ).rejects.toMatchObject({
      response: {
        status: 409,
      },
    });
  });

  // Test 6
  it("should return attendance session details", async () => {
    server.use(
      http.get(
        `${BASE_URL}/sessions/:id`,
        ({ params }) => {
          expect(params.id).toBe("20");

          return HttpResponse.json({
            success: true,
            data: mockSession,
          });
        },
      ),
    );

    const result = await getSessionById(20);

    expect(result).toEqual(mockSession);
  });

  // Test 7
  it("should reject a missing attendance session", async () => {
    server.use(
      http.get(`${BASE_URL}/sessions/:id`, () => {
        return HttpResponse.json(
          {
            success: false,
            message: "Attendance session not found",
          },
          { status: 404 },
        );
      }),
    );

    await expect(
      getSessionById(999),
    ).rejects.toMatchObject({
      response: {
        status: 404,
      },
    });
  });

  // Test 8
  it("should close an attendance session", async () => {
    server.use(
      http.patch(
        `${BASE_URL}/sessions/:id/close`,
        ({ params }) => {
          expect(params.id).toBe("20");

          return HttpResponse.json({
            success: true,
            data: mockClosedSession,
          });
        },
      ),
    );

    const result = await closeSession(20);

    expect(result).toEqual(mockClosedSession);
    expect(result.status).toBe("CLOSED");
  });

  // Test 9
  it("should reject an already closed session", async () => {
    server.use(
      http.patch(
        `${BASE_URL}/sessions/:id/close`,
        () => {
          return HttpResponse.json(
            {
              success: false,
              message:
                "Attendance session is already closed",
            },
            { status: 409 },
          );
        },
      ),
    );

    await expect(
      closeSession(20),
    ).rejects.toMatchObject({
      response: {
        status: 409,
      },
    });
  });

  // Test 10
  it("should return attendance records and statistics", async () => {
    server.use(
      http.get(
        `${BASE_URL}/sessions/:id/records`,
        ({ params }) => {
          expect(params.id).toBe("20");

          return HttpResponse.json({
            success: true,
            data: mockAttendanceResult,
          });
        },
      ),
    );

    const result = await getSessionRecords(20);

    expect(result).toEqual(mockAttendanceResult);
    expect(result.statistics.present).toBe(1);
    expect(result.statistics.attendanceRate)
      .toBe(100);
  });

  // Test 11
  it("should reject forbidden attendance records access", async () => {
    server.use(
      http.get(
        `${BASE_URL}/sessions/:id/records`,
        () => {
          return HttpResponse.json(
            {
              success: false,
              message: "Forbidden",
            },
            { status: 403 },
          );
        },
      ),
    );

    await expect(
      getSessionRecords(20),
    ).rejects.toMatchObject({
      response: {
        status: 403,
      },
    });
  });

  // Test 12
  it("should generate a session QR code", async () => {
    server.use(
      http.post(
        `${BASE_URL}/sessions/:id/qr`,
        ({ params }) => {
          expect(params.id).toBe("20");

          return HttpResponse.json({
            success: true,
            data: mockQR,
          });
        },
      ),
    );

    const result = await generateSessionQR(20);

    expect(result).toEqual(mockQR);
    expect(result.expiresIn).toBe(60);
    expect(result.sessionId).toBe(20);
  });

  // Test 13
  it("should reject QR generation for closed sessions", async () => {
    server.use(
      http.post(
        `${BASE_URL}/sessions/:id/qr`,
        () => {
          return HttpResponse.json(
            {
              success: false,
              message: "Attendance session is closed",
            },
            { status: 409 },
          );
        },
      ),
    );

    await expect(
      generateSessionQR(20),
    ).rejects.toMatchObject({
      response: {
        status: 409,
      },
    });
  });

  // Test 14
  it("should propagate QR Service unavailable errors", async () => {
    server.use(
      http.post(
        `${BASE_URL}/sessions/:id/qr`,
        () => {
          return HttpResponse.json(
            {
              success: false,
              message: "QR Service is unavailable",
            },
            { status: 503 },
          );
        },
      ),
    );

    await expect(
      generateSessionQR(20),
    ).rejects.toMatchObject({
      response: {
        status: 503,
        data: {
          message: "QR Service is unavailable",
        },
      },
    });
  });
});
