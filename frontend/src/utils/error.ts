
import axios from "axios";

export function getErrorMessage(
  error: unknown
): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Không thể kết nối đến máy chủ";
    }

    return (
      error.response.data?.message ||
      "Đã xảy ra lỗi khi xử lý yêu cầu"
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Đã xảy ra lỗi không xác định";
}
