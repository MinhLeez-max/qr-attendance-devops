
export function extractQRToken(
  rawValue: string
): string {
  const value = rawValue.trim();

  if (!value || value.length > 8192) {
    throw new Error("Nội dung mã QR không hợp lệ");
  }

  let token = value;

  // QR chứa JSON.
  if (value.startsWith("{")) {
    try {
      const parsed = JSON.parse(value);

      if (typeof parsed.token !== "string") {
        throw new Error();
      }

      token = parsed.token;
    } catch {
      throw new Error("Mã QR không chứa token hợp lệ");
    }
  }

  // QR chứa URL.
  if (
    value.startsWith("https://") ||
    value.startsWith("http://")
  ) {
    const url = new URL(value);

    token = url.searchParams.get("token") ?? "";
  }

  token = token.trim();

  // Kiểm tra định dạng JWT.
  const jwtPattern =
    /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

  if (!jwtPattern.test(token)) {
    throw new Error(
      "Đây không phải mã QR điểm danh hợp lệ"
    );
  }

  return token;
}
