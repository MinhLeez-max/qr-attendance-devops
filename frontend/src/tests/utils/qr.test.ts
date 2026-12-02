
import { describe, expect, it } from "vitest";

import { extractQRToken } from "../../utils/qr";

const validToken =
  "eyJhbGciOiJIUzI1NiJ9.eyJzZXNzaW9uSWQiOjF9.signature";

describe("extractQRToken", () => {
  // Test 1
  it("should extract a raw JWT token", () => {
    expect(extractQRToken(validToken))
      .toBe(validToken);
  });

  // Test 2
  it("should trim whitespace around a JWT", () => {
    expect(
      extractQRToken(`  ${validToken}  `),
    ).toBe(validToken);
  });

  // Test 3
  it("should accept Base64URL characters", () => {
    const token = "abc-_123.def-_456.ghi-_789";

    expect(extractQRToken(token))
      .toBe(token);
  });

  // Test 4
  it("should extract a token from JSON", () => {
    const raw = JSON.stringify({
      token: validToken,
    });

    expect(extractQRToken(raw))
      .toBe(validToken);
  });

  // Test 5
  it("should trim a token extracted from JSON", () => {
    const raw = JSON.stringify({
      token: `  ${validToken}  `,
    });

    expect(extractQRToken(raw))
      .toBe(validToken);
  });

  // Test 6
  it("should extract a token from an HTTPS URL", () => {
    const raw =
      `https://attendance.example/check-in?token=${validToken}`;

    expect(extractQRToken(raw))
      .toBe(validToken);
  });

  // Test 7
  it("should extract a token from an HTTP URL", () => {
    const raw =
      `http://localhost:5173/scan?token=${validToken}`;

    expect(extractQRToken(raw))
      .toBe(validToken);
  });

  // Test 8
  it("should extract a token from multiple query parameters", () => {
    const raw =
      `https://attendance.example/scan?classId=10&token=${validToken}&sessionId=20`;

    expect(extractQRToken(raw))
      .toBe(validToken);
  });

  // Test 9
  it("should reject an empty value", () => {
    expect(() => extractQRToken(""))
      .toThrow("Nội dung mã QR không hợp lệ");
  });

  // Test 10
  it("should reject whitespace-only values", () => {
    expect(() => extractQRToken("   "))
      .toThrow("Nội dung mã QR không hợp lệ");
  });

  // Test 11
  it("should reject values longer than 8192 characters", () => {
    const raw = "a".repeat(8193);

    expect(() => extractQRToken(raw))
      .toThrow("Nội dung mã QR không hợp lệ");
  });

  // Test 12
  it("should reject malformed JSON", () => {
    expect(() => extractQRToken("{invalid"))
      .toThrow("Mã QR không chứa token hợp lệ");
  });

  // Test 13
  it("should reject JSON without a token", () => {
    const raw = JSON.stringify({
      sessionId: 20,
    });

    expect(() => extractQRToken(raw))
      .toThrow("Mã QR không chứa token hợp lệ");
  });

  // Test 14
  it("should reject non-string JSON tokens", () => {
    const raw = JSON.stringify({
      token: 123456,
    });

    expect(() => extractQRToken(raw))
      .toThrow("Mã QR không chứa token hợp lệ");
  });

  // Test 15
  it("should reject URLs without a token", () => {
    const raw =
      "https://attendance.example/scan?classId=10";

    expect(() => extractQRToken(raw))
      .toThrow(
        "Đây không phải mã QR điểm danh hợp lệ",
      );
  });

  // Test 16
  it("should reject invalid JWT formats", () => {
    expect(() => extractQRToken("invalid-token"))
      .toThrow(
        "Đây không phải mã QR điểm danh hợp lệ",
      );
  });

  // Test 17
  it("should reject JWTs with missing segments", () => {
    expect(() => extractQRToken("header.payload"))
      .toThrow(
        "Đây không phải mã QR điểm danh hợp lệ",
      );
  });

  // Test 18
  it("should reject JWTs with invalid characters", () => {
    expect(() => extractQRToken("abc.def.ghi!"))
      .toThrow(
        "Đây không phải mã QR điểm danh hợp lệ",
      );
  });

  // Test 19
  it("should reject empty JSON tokens", () => {
    const raw = JSON.stringify({
      token: "",
    });

    expect(() => extractQRToken(raw))
      .toThrow(
        "Đây không phải mã QR điểm danh hợp lệ",
      );
  });

  // Test 20
  it("should reject malformed URLs", () => {
    expect(() => extractQRToken("https://"))
      .toThrow();
  });
});
