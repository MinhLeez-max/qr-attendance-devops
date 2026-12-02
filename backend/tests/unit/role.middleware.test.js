
const authorize = require(
  "../../src/middlewares/role.middleware"
);

describe("Role Middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {};

    res = {};

    next = jest.fn();
  });

  test("should allow ADMIN", () => {
    req.user = {
      id: 1,
      role: "ADMIN"
    };

    const middleware = authorize("ADMIN");

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
  });

  test("should allow LECTURER", () => {
    req.user = {
      id: 2,
      role: "LECTURER"
    };

    const middleware = authorize(
      "ADMIN",
      "LECTURER"
    );

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
  });

  test("should reject STUDENT from admin route", () => {
    req.user = {
      id: 3,
      role: "STUDENT"
    };

    const middleware = authorize("ADMIN");

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 403
      })
    );
  });

  test("should reject unauthenticated request", () => {
    const middleware = authorize("ADMIN");

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 401
      })
    );
  });

  test("should allow STUDENT on student route", () => {
    req.user = {
      id: 3,
      role: "STUDENT"
    };

    const middleware = authorize("STUDENT");

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
  });
});
