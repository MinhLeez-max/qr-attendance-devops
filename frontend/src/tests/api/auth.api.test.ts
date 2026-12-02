
import {
  describe,
  test,
  expect,
  vi,
} from "vitest";

import {
  loginApi,
  getMeApi,
} from "../../api/auth.api";

import {
  mockUser,
  mockAccessToken,
} from "../mocks/handlers";

describe("Authentication API", () => {
  test("should login successfully", async () => {
    const result = await loginApi({
      email: mockUser.email,
      password: "TestPassword@123",
    });

    expect(result.accessToken)
      .toBe(mockAccessToken);

    expect(result.user.role)
      .toBe("STUDENT");
  });

  test("should reject incorrect password", async () => {
    await expect(
      loginApi({
        email: mockUser.email,
        password: "wrong-password",
      }),
    ).rejects.toMatchObject({
      response: {
        status: 401,
      },
    });
  });

  test("should fetch authenticated profile", async () => {
    localStorage.setItem(
      "accessToken",
      mockAccessToken,
    );

    const result = await getMeApi();

    expect(result.id).toBe(mockUser.id);

    expect(result.email).toBe(mockUser.email);
  });

  test("should reject missing access token", async () => {
    await expect(
      getMeApi(),
    ).rejects.toMatchObject({
      response: {
        status: 401,
      },
    });
  });

  test("should clear invalid access token", async () => {
    localStorage.setItem(
      "accessToken",
      "invalid-token",
    );

    await expect(getMeApi()).rejects.toMatchObject({
      response: {
        status: 401,
      },
    });

    expect(
      localStorage.getItem("accessToken"),
    ).toBeNull();
  });

  test("should dispatch unauthorized event", async () => {
    const listener = vi.fn();

    window.addEventListener(
      "auth:unauthorized",
      listener,
    );

    try {
      localStorage.setItem(
        "accessToken",
        "expired-token",
      );

      await expect(
        getMeApi(),
      ).rejects.toMatchObject({
        response: {
          status: 401,
        },
      });

      expect(listener).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener(
        "auth:unauthorized",
        listener,
      );
    }
  });
});
