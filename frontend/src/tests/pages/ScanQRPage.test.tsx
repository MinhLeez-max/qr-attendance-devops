
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  act,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { MemoryRouter } from "react-router-dom";

import toast from "react-hot-toast";

import ScanQRPage from "../../pages/student/ScanQRPage";

import { checkIn } from "../../api/attendance.api";
import { getErrorMessage } from "../../utils/error";
import { formatDateTime } from "../../utils/date";

import {
  mockStudent,
  mockClassroom,
} from "../mocks/classroom.fixtures";

import type {
  CheckInResult,
} from "../../types/attendance";

const { validToken, scannerCallback } = vi.hoisted(() => ({
  validToken:
    "eyJhbGciOiJIUzI1NiJ9.eyJzZXNzaW9uSWQiOjF9.signature",

  scannerCallback: {
    current: null as ((value: string) => void) | null,
  },
}));

vi.mock("../../api/attendance.api", () => ({
  checkIn: vi.fn(),
}));

vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({
    user: mockStudent,
  }),
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("../../components/student/QRScanner", () => ({
  default: ({
    onScan,
  }: {
    onScan: (value: string) => void;
  }) => {
    scannerCallback.current = onScan;

    return (
      <div>
        <p>Mock QR Scanner</p>

        <button onClick={() => onScan(validToken)}>
          Scan valid QR
        </button>

        <button onClick={() => onScan("invalid-qr")}>
          Scan invalid QR
        </button>
      </div>
    );
  },
}));

const mockResult: CheckInResult = {
  id: 1,
  sessionId: 20,
  studentId: mockStudent.id,
  checkedAt: "2026-12-02T03:00:30.000Z",

  session: {
    id: 20,
    classId: mockClassroom.id,
    title: "DevOps - Buổi 1",
    status: "OPEN",
    startTime: "2026-12-02T03:00:00.000Z",
    endTime: null,
    createdAt: "2026-12-02T03:00:00.000Z",
    class: mockClassroom,
  },
};

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

  const invalidateSpy = vi.spyOn(
    queryClient,
    "invalidateQueries",
  );

  const result = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ScanQRPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );

  return {
    ...result,
    invalidateSpy,
  };
}

async function scanValidQR() {
  const user = userEvent.setup();

  await user.click(
    screen.getByRole("button", {
      name: "Scan valid QR",
    }),
  );
}

describe("ScanQRPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("DEV", true);

    scannerCallback.current = null;

    vi.mocked(checkIn).mockResolvedValue(mockResult);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  // Test 1
  it("should render student information and scanner", () => {
    renderPage();

    expect(
      screen.getByRole("heading", {
        name: "Quét mã QR điểm danh",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText(mockStudent.fullName))
      .toBeInTheDocument();

    expect(screen.getByText(mockStudent.studentCode))
      .toBeInTheDocument();

    expect(screen.getByText("Mock QR Scanner"))
      .toBeInTheDocument();
  });

  // Test 2
  it("should reject an invalid QR token", async () => {
    const user = userEvent.setup();

    renderPage();

    await user.click(
      screen.getByRole("button", {
        name: "Scan invalid QR",
      }),
    );

    expect(screen.getByRole("alert"))
      .toHaveTextContent(
        "Đây không phải mã QR điểm danh hợp lệ",
      );

    expect(checkIn).not.toHaveBeenCalled();
  });

  // Test 3
  it("should submit a valid QR token", async () => {
    renderPage();

    await scanValidQR();

    expect(
      await screen.findByText("Điểm danh thành công!"),
    ).toBeInTheDocument();

    expect(checkIn).toHaveBeenCalledTimes(1);

    expect(
      vi.mocked(checkIn).mock.calls[0][0],
    ).toEqual({
      token: validToken,
    });
  });

  // Test 4
  it("should display successful attendance details", async () => {
    renderPage();

    await scanValidQR();

    await screen.findByText("Điểm danh thành công!");

    expect(screen.getByText("DevOps - Buổi 1"))
      .toBeInTheDocument();

    expect(screen.getByText("Có mặt"))
      .toBeInTheDocument();

    expect(
      screen.getByText(
        formatDateTime(mockResult.checkedAt),
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: "Xem lịch sử điểm danh",
      }),
    ).toHaveAttribute("href", "/history");
  });

  // Test 5
  it("should invalidate history and dashboard queries", async () => {
    const { invalidateSpy } = renderPage();

    await scanValidQR();

    await screen.findByText("Điểm danh thành công!");

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["attendance-history"],
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["student-dashboard"],
    });

    expect(toast.success).toHaveBeenCalledWith(
      "Điểm danh thành công",
    );
  });

  // Test 6
  it("should display the pending state", async () => {
    let resolveRequest!: (
      value: CheckInResult
    ) => void;

    vi.mocked(checkIn).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    renderPage();

    await scanValidQR();

    expect(
      await screen.findByText(
        "Đang xác thực điểm danh...",
      ),
    ).toBeInTheDocument();

    expect(screen.queryByText("Mock QR Scanner"))
      .not.toBeInTheDocument();

    await waitFor(() => {
      expect(checkIn).toHaveBeenCalled();
    });

    resolveRequest(mockResult);

    expect(
      await screen.findByText("Điểm danh thành công!"),
    ).toBeInTheDocument();
  });

  // Test 7
  it("should prevent concurrent duplicate submissions", async () => {
    let resolveRequest!: (
      value: CheckInResult
    ) => void;

    vi.mocked(checkIn).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    renderPage();

    act(() => {
      scannerCallback.current?.(validToken);
      scannerCallback.current?.(validToken);
      scannerCallback.current?.(validToken);
    });

    await waitFor(() => {
      expect(checkIn).toHaveBeenCalledTimes(1);
    });

    resolveRequest(mockResult);

    await screen.findByText("Điểm danh thành công!");

    expect(checkIn).toHaveBeenCalledTimes(1);
  });

  // Test 8
  it("should display API errors and allow another scan", async () => {
    const error = new Error("QR code has expired");

    vi.mocked(checkIn)
      .mockRejectedValueOnce(error)
      .mockResolvedValue(mockResult);

    renderPage();

    await scanValidQR();

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent(getErrorMessage(error));

    expect(screen.getByText("Mock QR Scanner"))
      .toBeInTheDocument();

    await scanValidQR();

    expect(
      await screen.findByText("Điểm danh thành công!"),
    ).toBeInTheDocument();

    expect(checkIn).toHaveBeenCalledTimes(2);
  });

  // Test 9
  it("should reset the scanner after successful attendance", async () => {
    const user = userEvent.setup();

    renderPage();

    await scanValidQR();

    await screen.findByText("Điểm danh thành công!");

    await user.click(
      screen.getByRole("button", {
        name: "Quét mã khác",
      }),
    );

    expect(screen.getByText("Mock QR Scanner"))
      .toBeInTheDocument();

    expect(
      screen.queryByText("Điểm danh thành công!"),
    ).not.toBeInTheDocument();

    expect(screen.queryByRole("alert"))
      .not.toBeInTheDocument();
  });

  // Test 10
  it("should support manual token input in development", async () => {
    const user = userEvent.setup();

    renderPage();

    await user.click(
      screen.getByText(
        "Nhập token thủ công (Development)",
      ),
    );

    const submitButton = screen.getByRole("button", {
      name: "Xác nhận điểm danh",
    });

    expect(submitButton).toBeDisabled();

    await user.type(
      screen.getByPlaceholderText("Dán QR token..."),
      validToken,
    );

    expect(submitButton).toBeEnabled();

    await user.click(submitButton);

    expect(
      await screen.findByText("Điểm danh thành công!"),
    ).toBeInTheDocument();

    expect(
      vi.mocked(checkIn).mock.calls[0][0],
    ).toEqual({
      token: validToken,
    });
  });

  // Test 11
  it("should hide manual token input in production", () => {
    vi.stubEnv("DEV", false);

    renderPage();

    expect(
      screen.queryByPlaceholderText("Dán QR token..."),
    ).not.toBeInTheDocument();
  });

  // Test 12
  it("should handle successful results without optional details", async () => {
    vi.mocked(checkIn).mockResolvedValue({
      id: 1,
    });

    renderPage();

    await scanValidQR();

    expect(
      await screen.findByText("Điểm danh thành công!"),
    ).toBeInTheDocument();

    expect(screen.queryByText("Buổi điểm danh"))
      .not.toBeInTheDocument();

    expect(screen.queryByText("Thời gian"))
      .not.toBeInTheDocument();
  });
});
