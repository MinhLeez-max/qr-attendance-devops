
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
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import { useQuery } from "@tanstack/react-query";

import QRDisplay from "../../components/attendance/QRDisplay";

import { generateSessionQR } from "../../api/attendance.api";
import { formatCountdown } from "../../utils/date";

import type { QRData } from "../../types/attendance";

vi.mock("@tanstack/react-query", () => ({
  useQuery: vi.fn(),
}));

vi.mock("../../api/attendance.api", () => ({
  generateSessionQR: vi.fn(),
}));

const BASE_TIME = new Date(
  "2026-12-02T03:00:00.000Z",
).getTime();

const refetch = vi.fn();

function createQR(seconds = 60): QRData {
  return {
    token: "mock-qr-token",
    qrImage: "data:image/png;base64,mock-image",
    sessionId: 20,
    classId: 10,
    expiresIn: 60,
    expiresAt: new Date(
      BASE_TIME + seconds * 1000,
    ).toISOString(),
  };
}

function mockQuery(
  overrides: {
    data?: QRData;
    isFetching?: boolean;
    isError?: boolean;
    error?: Error | null;
  } = {},
) {
  vi.mocked(useQuery).mockReturnValue({
    data: createQR(),
    refetch,
    isFetching: false,
    isError: false,
    error: null,
    ...overrides,
  } as unknown as ReturnType<typeof useQuery>);
}

describe("QRDisplay", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.useFakeTimers();
    vi.setSystemTime(BASE_TIME);

    refetch.mockResolvedValue({});

    mockQuery();
  });

  afterEach(() => {
    cleanup();

    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  // Test 1
  it("should display a valid QR image and countdown", () => {
    render(<QRDisplay sessionId={20} />);

    expect(
      screen.getByRole("img", {
        name: "Mã QR điểm danh",
      }),
    ).toHaveAttribute(
      "src",
      createQR().qrImage,
    );

    expect(
      screen.getByText(formatCountdown(60)),
    ).toHaveClass("text-green-600");
  });

  // Test 2
  it("should display loading state and disable refresh", () => {
    mockQuery({
      data: undefined,
      isFetching: true,
    });

    render(<QRDisplay sessionId={20} />);

    expect(
      screen.getByText("Đang tạo mã QR..."),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Làm mới mã QR",
      }),
    ).toBeDisabled();
  });

  // Test 3
  it("should display an error and allow retry", () => {
    mockQuery({
      data: undefined,
      isError: true,
      error: new Error("QR Service unavailable"),
    });

    render(<QRDisplay sessionId={20} />);

    expect(
      screen.queryByRole("img"),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByText("Đang tạo mã QR..."),
    ).not.toBeInTheDocument();

    const button = screen.getByRole("button", {
      name: "Làm mới mã QR",
    });

    expect(button).toBeEnabled();

    fireEvent.click(button);

    expect(refetch).toHaveBeenCalledTimes(1);
  });

  // Test 4
  it("should display invalid expiry state", () => {
    mockQuery({
      data: {
        ...createQR(),
        expiresAt: "invalid-date",
      },
    });

    render(<QRDisplay sessionId={20} />);

    expect(
      screen.getByText(
        "Mã QR đã hết hạn hoặc không hợp lệ",
      ),
    ).toBeInTheDocument();

    expect(refetch).not.toHaveBeenCalled();
  });

  // Test 5
  it("should refresh the QR code manually", () => {
    render(<QRDisplay sessionId={20} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Làm mới mã QR",
      }),
    );

    expect(refetch).toHaveBeenCalledTimes(1);
  });

  // Test 6
  it("should update the countdown every second", () => {
    render(<QRDisplay sessionId={20} />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(
      screen.getByText(formatCountdown(59)),
    ).toBeInTheDocument();
  });

  // Test 7
  it("should display orange and red countdown states", () => {
    mockQuery({
      data: createQR(20),
    });

    render(<QRDisplay sessionId={20} />);

    expect(
      screen.getByText(formatCountdown(20)),
    ).toHaveClass("text-orange-500");

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(
      screen.getByText(formatCountdown(10)),
    ).toHaveClass("text-red-600");
  });

  // Test 8
  it("should automatically refresh an expired QR code", () => {
    mockQuery({
      data: createQR(1),
    });

    render(<QRDisplay sessionId={20} />);

    expect(refetch).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(refetch).toHaveBeenCalledTimes(1);

    expect(
      screen.getByText(
        "Mã QR đã hết hạn hoặc không hợp lệ",
      ),
    ).toBeInTheDocument();
  });

  // Test 9
  it("should configure the query and clean up the timer", async () => {
    const clearIntervalSpy = vi.spyOn(
      window,
      "clearInterval",
    );

    vi.mocked(generateSessionQR).mockResolvedValue(
      createQR(),
    );

    const { unmount } = render(
      <QRDisplay sessionId={20} />,
    );

    expect(useQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ["session-qr", 20],
        staleTime: Infinity,
        gcTime: 0,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      }),
    );

    const options = vi.mocked(useQuery)
      .mock.calls[0][0];

    const queryFn = options.queryFn as () => Promise<QRData>;

    await queryFn();

    expect(generateSessionQR)
      .toHaveBeenCalledWith(20);

    unmount();

    expect(clearIntervalSpy)
      .toHaveBeenCalled();
  });
});
