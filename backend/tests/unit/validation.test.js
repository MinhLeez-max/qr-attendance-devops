
const {
  parseId
} = require("../../src/utils/validation");

describe("ID Validation", () => {
  test("should accept a positive integer", () => {
    expect(parseId(1)).toBe(1);
  });

  test("should convert a numeric string", () => {
    expect(parseId("10")).toBe(10);
  });

  test("should reject zero", () => {
    expect(() => parseId(0)).toThrow();
  });

  test("should reject negative numbers", () => {
    expect(() => parseId(-1)).toThrow();
  });

  test("should reject non-integer numbers", () => {
    expect(() => parseId(1.5)).toThrow();
  });

  test("should reject invalid strings", () => {
    expect(() => parseId("abc")).toThrow();
  });

  test("should reject out-of-range integers", () => {
    expect(() => {
      parseId(2147483648);
    }).toThrow();
  });

  test("should reject undefined", () => {
    expect(() => {
      parseId(undefined);
    }).toThrow();
  });
});
