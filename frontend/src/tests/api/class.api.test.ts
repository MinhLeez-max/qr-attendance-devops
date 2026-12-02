
import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { server } from "../mocks/server";

import {
  mockClassroom,
  mockEnrollment,
  paginate,
} from "../mocks/classroom.fixtures";

import {
  getClasses,
  getClassById,
  createClass,
  updateClass,
  getClassStudents,
  addStudentToClass,
  removeStudentFromClass,
} from "../../api/class.api";

const BASE_URL = "*/api/classes";

describe("Class API", () => {
  // Test 1
  it("should return the classroom list", async () => {
    const data = paginate([mockClassroom]);

    server.use(
      http.get(BASE_URL, () => {
        return HttpResponse.json({
          success: true,
          data,
        });
      }),
    );

    const result = await getClasses();

    expect(result).toEqual(data);
    expect(result.items).toHaveLength(1);
    expect(result.pagination.total).toBe(1);
  });

  // Test 2
  it("should send search and pagination parameters", async () => {
    server.use(
      http.get(BASE_URL, ({ request }) => {
        const url = new URL(request.url);

        expect(url.searchParams.get("page"))
          .toBe("2");

        expect(url.searchParams.get("limit"))
          .toBe("5");

        expect(url.searchParams.get("search"))
          .toBe("DevOps");

        return HttpResponse.json({
          success: true,
          data: paginate([], 2, 5),
        });
      }),
    );

    const result = await getClasses({
      page: 2,
      limit: 5,
      search: "DevOps",
    });

    expect(result.items).toEqual([]);
    expect(result.pagination.page).toBe(2);
    expect(result.pagination.limit).toBe(5);
  });

  // Test 3
  it("should return classroom details", async () => {
    server.use(
      http.get(`${BASE_URL}/:id`, ({ params }) => {
        expect(params.id).toBe("10");

        return HttpResponse.json({
          success: true,
          data: mockClassroom,
        });
      }),
    );

    const result = await getClassById(10);

    expect(result).toEqual(mockClassroom);
  });

  // Test 4
  it("should create a classroom", async () => {
    const formData = {
      classCode: "DEVOPS01",
      className: "DevOps Fundamentals",
      lecturerId: 2,
    };

    server.use(
      http.post(BASE_URL, async ({ request }) => {
        expect(await request.json())
          .toEqual(formData);

        return HttpResponse.json(
          {
            success: true,
            data: mockClassroom,
          },
          { status: 201 },
        );
      }),
    );

    const result = await createClass(formData);

    expect(result).toEqual(mockClassroom);
  });

  // Test 5
  it("should update a classroom", async () => {
    const formData = {
      classCode: "DEVOPS02",
      className: "Advanced DevOps",
      lecturerId: 2,
    };

    const updatedClass = {
      ...mockClassroom,
      ...formData,
    };

    server.use(
      http.patch(
        `${BASE_URL}/:id`,
        async ({ params, request }) => {
          expect(params.id).toBe("10");

          expect(await request.json())
            .toEqual(formData);

          return HttpResponse.json({
            success: true,
            data: updatedClass,
          });
        },
      ),
    );

    const result = await updateClass(
      10,
      formData,
    );

    expect(result).toEqual(updatedClass);
  });

  // Test 6
  it("should return students from an array response", async () => {
    server.use(
      http.get(
        `${BASE_URL}/:id/students`,
        ({ params }) => {
          expect(params.id).toBe("10");

          return HttpResponse.json({
            success: true,
            data: [mockEnrollment],
          });
        },
      ),
    );

    const result = await getClassStudents(10);

    expect(result).toEqual([mockEnrollment]);
  });

  // Test 7
  it("should extract students from a paginated response", async () => {
    server.use(
      http.get(
        `${BASE_URL}/:id/students`,
        () => {
          return HttpResponse.json({
            success: true,
            data: paginate([mockEnrollment]),
          });
        },
      ),
    );

    const result = await getClassStudents(10);

    expect(result).toEqual([mockEnrollment]);
  });

  // Test 8
  it("should add a student to a classroom", async () => {
    server.use(
      http.post(
        `${BASE_URL}/:id/students`,
        async ({ params, request }) => {
          expect(params.id).toBe("10");

          expect(await request.json()).toEqual({
            studentId: 3,
          });

          return HttpResponse.json(
            {
              success: true,
              data: mockEnrollment,
            },
            { status: 201 },
          );
        },
      ),
    );

    const result = await addStudentToClass(10, 3);

    expect(result).toEqual(mockEnrollment);
  });

  // Test 9
  it("should remove a student from a classroom", async () => {
    server.use(
      http.delete(
        `${BASE_URL}/:id/students/:studentId`,
        ({ params }) => {
          expect(params.id).toBe("10");
          expect(params.studentId).toBe("3");

          return HttpResponse.json({
            success: true,
            data: mockEnrollment,
          });
        },
      ),
    );

    const result = await removeStudentFromClass(
      10,
      3,
    );

    expect(result).toEqual(mockEnrollment);
  });

  // Test 10
  it("should reject a missing classroom", async () => {
    server.use(
      http.get(`${BASE_URL}/:id`, () => {
        return HttpResponse.json(
          {
            success: false,
            message: "Class not found",
          },
          { status: 404 },
        );
      }),
    );

    await expect(
      getClassById(999),
    ).rejects.toMatchObject({
      response: {
        status: 404,
        data: {
          message: "Class not found",
        },
      },
    });
  });

  // Test 11
  it("should reject duplicate classroom codes", async () => {
    server.use(
      http.post(BASE_URL, () => {
        return HttpResponse.json(
          {
            success: false,
            message: "Class code already exists",
          },
          { status: 409 },
        );
      }),
    );

    await expect(
      createClass({
        classCode: "DEVOPS01",
        className: "Duplicate Class",
        lecturerId: 2,
      }),
    ).rejects.toMatchObject({
      response: {
        status: 409,
      },
    });
  });

  // Test 12
  it("should reject duplicate student enrollment", async () => {
    server.use(
      http.post(
        `${BASE_URL}/:id/students`,
        () => {
          return HttpResponse.json(
            {
              success: false,
              message: "Student already enrolled",
            },
            { status: 409 },
          );
        },
      ),
    );

    await expect(
      addStudentToClass(10, 3),
    ).rejects.toMatchObject({
      response: {
        status: 409,
      },
    });
  });

  // Test 13
  it("should reject removal after attendance sessions exist", async () => {
    server.use(
      http.delete(
        `${BASE_URL}/:id/students/:studentId`,
        () => {
          return HttpResponse.json(
            {
              success: false,
              message:
                "Cannot remove students after attendance sessions have been created",
            },
            { status: 409 },
          );
        },
      ),
    );

    await expect(
      removeStudentFromClass(10, 3),
    ).rejects.toMatchObject({
      response: {
        status: 409,
      },
    });
  });
});
