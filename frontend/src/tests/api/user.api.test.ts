
import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { server } from "../mocks/server";

import {
  mockLecturer,
  mockStudent,
  paginate,
} from "../mocks/classroom.fixtures";

import {
  getUsers,
  getLecturers,
  getStudents,
} from "../../api/user.api";

const BASE_URL = "*/api/users";

describe("User API", () => {
  // Test 1
  it("should return a paginated user list", async () => {
    const data = paginate([
      mockLecturer,
      mockStudent,
    ]);

    server.use(
      http.get(BASE_URL, () => {
        return HttpResponse.json({
          success: true,
          data,
        });
      }),
    );

    const result = await getUsers();

    expect(result).toEqual(data);
    expect(result.items).toHaveLength(2);
    expect(result.pagination.total).toBe(2);
  });

  // Test 2
  it("should send user filters and pagination", async () => {
    server.use(
      http.get(BASE_URL, ({ request }) => {
        const url = new URL(request.url);

        expect(url.searchParams.get("role"))
          .toBe("STUDENT");

        expect(url.searchParams.get("search"))
          .toBe("Test");

        expect(url.searchParams.get("page"))
          .toBe("1");

        expect(url.searchParams.get("limit"))
          .toBe("5");

        return HttpResponse.json({
          success: true,
          data: paginate([mockStudent], 1, 5),
        });
      }),
    );

    const result = await getUsers({
      role: "STUDENT",
      search: "Test",
      page: 1,
      limit: 5,
    });

    expect(result.items).toEqual([mockStudent]);
    expect(result.pagination.limit).toBe(5);
  });

  // Test 3
  it("should return an empty user list", async () => {
    server.use(
      http.get(BASE_URL, () => {
        return HttpResponse.json({
          success: true,
          data: paginate([]),
        });
      }),
    );

    const result = await getUsers();

    expect(result.items).toEqual([]);
    expect(result.pagination.total).toBe(0);
    expect(result.pagination.totalPages).toBe(0);
  });

  // Test 4
  it("should return lecturers from an array response", async () => {
    server.use(
      http.get(`${BASE_URL}/lecturers`, () => {
        return HttpResponse.json({
          success: true,
          data: [mockLecturer],
        });
      }),
    );

    const result = await getLecturers();

    expect(result).toEqual([mockLecturer]);
  });

  // Test 5
  it("should extract lecturers from a paginated response", async () => {
    server.use(
      http.get(`${BASE_URL}/lecturers`, () => {
        return HttpResponse.json({
          success: true,
          data: paginate([mockLecturer]),
        });
      }),
    );

    const result = await getLecturers();

    expect(result).toEqual([mockLecturer]);
  });

  // Test 6
  it("should return students from an array response", async () => {
    server.use(
      http.get(`${BASE_URL}/students`, () => {
        return HttpResponse.json({
          success: true,
          data: [mockStudent],
        });
      }),
    );

    const result = await getStudents();

    expect(result).toEqual([mockStudent]);
  });

  // Test 7
  it("should extract students from a paginated response", async () => {
    server.use(
      http.get(`${BASE_URL}/students`, () => {
        return HttpResponse.json({
          success: true,
          data: paginate([mockStudent]),
        });
      }),
    );

    const result = await getStudents();

    expect(result).toEqual([mockStudent]);
  });

  // Test 8
  it("should reject forbidden user access", async () => {
    server.use(
      http.get(BASE_URL, () => {
        return HttpResponse.json(
          {
            success: false,
            message: "Forbidden",
          },
          { status: 403 },
        );
      }),
    );

    await expect(
      getUsers(),
    ).rejects.toMatchObject({
      response: {
        status: 403,
        data: {
          message: "Forbidden",
        },
      },
    });
  });

  // Test 9
  it("should propagate server errors", async () => {
    server.use(
      http.get(`${BASE_URL}/students`, () => {
        return HttpResponse.json(
          {
            success: false,
            message: "Internal Server Error",
          },
          { status: 500 },
        );
      }),
    );

    await expect(
      getStudents(),
    ).rejects.toMatchObject({
      response: {
        status: 500,
      },
    });
  });
});
