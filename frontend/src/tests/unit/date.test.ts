
import {
  describe,
  test,
  expect,
} from "vitest";

import {
  formatDateTime,
  formatCountdown,
} from "../../utils/date";

describe("Date Utilities", () => {
  test("should format a valid date", () => {
    const value = formatDateTime(
      "2026-12-02T03:00:00.000Z",
    );

    expect(value).not.toBe("—");

    expect(value).toContain("2026");
  });

  test("should handle null date", () => {
    expect(formatDateTime(null)).toBe("—");
  });

  test("should handle undefined date", () => {
    expect(formatDateTime(undefined)).toBe("—");
  });

  test("should handle invalid date", () => {
    expect(formatDateTime("invalid-date"))
      .toBe("—");
  });

  test("should format zero seconds", () => {
    expect(formatCountdown(0)).toBe("00:00");
  });

  test("should format 59 seconds", () => {
    expect(formatCountdown(59)).toBe("00:59");
  });

  test("should format 60 seconds", () => {
    expect(formatCountdown(60)).toBe("01:00");
  });

  test("should format 125 seconds", () => {
    expect(formatCountdown(125)).toBe("02:05");
  });

  test("should handle negative seconds", () => {
    expect(formatCountdown(-5)).toBe("00:00");
  });

  test("should handle fractional seconds", () => {
    expect(formatCountdown(59.9)).toBe("00:59");
  });
});
