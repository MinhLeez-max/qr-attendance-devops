
import {
  describe,
  test,
  expect,
} from "vitest";

import {
  AxiosError,
  AxiosHeaders,
} from "axios";

import { getErrorMessage } from "../../utils/error";

describe("Error Utilities", () => {
  test("should return standard error message", () => {
    const error = new Error("Test error");

    expect(getErrorMessage(error))
      .toBe("Test error");
  });

  test("should return backend error message", () => {
    const error = new AxiosError(
      "Request failed",
      "ERR_BAD_REQUEST",
      undefined,
      undefined,
      {
        data: {
          message: "QR code has expired",
        },

        status: 400,

        statusText: "Bad Request",

        headers: {},

        config: {
          headers: new AxiosHeaders(),
        },
      },
    );

    expect(getErrorMessage(error))
      .toBe("QR code has expired");
  });

  test("should handle network errors", () => {
    const error = new AxiosError(
      "Network Error",
      "ERR_NETWORK",
    );

    const message = getErrorMessage(error);

    expect(typeof message).toBe("string");

    expect(message.length).toBeGreaterThan(0);
  });

  test("should handle unknown errors", () => {
    const message = getErrorMessage(null);

    expect(typeof message).toBe("string");

    expect(message.length).toBeGreaterThan(0);
  });
});
