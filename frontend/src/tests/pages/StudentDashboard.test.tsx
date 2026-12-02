
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { MemoryRouter } from "react-router-dom";

import StudentDashboard from "../../pages/student/StudentDashboard";

import { getClasses } from "../../api/class.api";

import {
  getSessions,
  getAttendanceHistory,
} from "../../api/attendance.api";

import { formatDateTime } from "../../utils/date";

import {
  mockClassroom,
  mockStudent,
  paginate,
} from "../mocks/classroom.fixtures";

import type {
  AttendanceSession,
  AttendanceHistoryItem,
} from "../../types/attendance";

vi.mock("../../api/class.api", () => ({
  getClasses: vi.fn(),
}));

vi.mock("../../api/attendance.api", () => ({
  getSessions: vi.fn(),
  getAttendanceHistory: vi.fn(),
}));

vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({
    user: mockStudent,
  }),
}));

const mockSession: AttendanceSession = {
  id: 20,
  classId: mockClassroom.id,
  title: "DevOps - Buổi 1",
  status: "OPEN",
  startTime: "2026-12-02T03:00:00.000Z",
  endTime: null,
  createdAt: "2026-12-02T03:00:00.000Z",
  class: mockClassroom,
};

const mockRecord: AttendanceHistoryItem = {
  id: 1,
  sessionId: mockSession.id,
  studentId: mockStudent.id,
  checkedAt: "2026-12-02T03:00:30.000Z",
  session: mockSession,
};

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <StudentDashboard />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function waitForDashboard() {
  await screen.findByRole("heading", {
    name: mockStudent.fullName,
  });
}

function getStatCard(title: string) {
  const label = screen.getByText(title);

  return within(label.parentElement!);
}

describe("StudentDashboard", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(getClasses).mockResolvedValue({
      items: [mockClassroom],
      pagination: {
        page: 1,
        limit: 1,
        total: 5,
        totalPages: 5,
      },
    });

    vi.mocked(getAttendanceHistory)
      .mockResolvedValue({
        items: [mockRecord],
        pagination: {
          page: 1,
          limit: 5,
          total: 12,
          totalPages: 3,
        },
      });

    vi.mocked(getSessions).mockResolvedValue({
      items: [mockSession],
      pagination: {
        page: 1,
        limit: 1,
        total: 3,
        totalPages: 3,
      },
    });
  });

  // Test 1
  it("should display student information", async () => {
    renderDashboard();

    await waitForDashboard();

    expect(
      screen.getByText("Chào mừng sinh viên"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: mockStudent.fullName,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        `Mã sinh viên: ${mockStudent.studentCode}`,
      ),
    ).toBeInTheDocument();
  });

  // Test 2
  it("should request dashboard data with correct filters", async () => {
    renderDashboard();

    await waitForDashboard();

    expect(getClasses).toHaveBeenCalledWith({
      page: 1,
      limit: 1,
    });

    expect(
      getAttendanceHistory,
    ).toHaveBeenCalledWith({
      page: 1,
      limit: 5,
    });

    expect(getSessions).toHaveBeenCalledWith({
      page: 1,
      limit: 1,
      status: "OPEN",
    });
  });

  // Test 3
  it("should display total enrolled classes", async () => {
    renderDashboard();

    await waitForDashboard();

    expect(
      getStatCard("Lớp đang học").getByText("5"),
    ).toBeInTheDocument();
  });

  // Test 4
  it("should display total attendance records", async () => {
    renderDashboard();

    await waitForDashboard();

    expect(
      getStatCard("Đã điểm danh").getByText("12"),
    ).toBeInTheDocument();
  });

  // Test 5
  it("should display total open sessions", async () => {
    renderDashboard();

    await waitForDashboard();

    expect(
      getStatCard("Buổi đang mở").getByText("3"),
    ).toBeInTheDocument();
  });

  // Test 6
  it("should display recent attendance history", async () => {
    renderDashboard();

    await waitForDashboard();

    expect(
      screen.getByRole("heading", {
        name: "Điểm danh gần đây",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(mockSession.title),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        `${mockClassroom.classCode} · ${formatDateTime(
          mockRecord.checkedAt,
        )}`,
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Có mặt"),
    ).toBeInTheDocument();
  });

  // Test 7
  it("should provide a link to the QR scanner", async () => {
    renderDashboard();

    await waitForDashboard();

    expect(
      screen.getByRole("link", {
        name: "Quét mã QR điểm danh",
      }),
    ).toHaveAttribute("href", "/scan");
  });

  // Test 8
  it("should provide a link to attendance history", async () => {
    renderDashboard();

    await waitForDashboard();

    expect(
      screen.getByRole("link", {
        name: "Xem tất cả",
      }),
    ).toHaveAttribute("href", "/history");
  });

  // Test 9
  it("should display loading while fetching data", async () => {
    let resolveRequest!: (
      value: Awaited<ReturnType<typeof getClasses>>
    ) => void;

    vi.mocked(getClasses).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    renderDashboard();

    expect(
      screen.getByText("Đang tải dữ liệu..."),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(getClasses).toHaveBeenCalled();
    });

    resolveRequest(paginate([mockClassroom]));

    await waitForDashboard();

    expect(
      screen.queryByText("Đang tải dữ liệu..."),
    ).not.toBeInTheDocument();
  });

  // Test 10
  it("should handle errors and retry successfully", async () => {
    const user = userEvent.setup();

    vi.mocked(getClasses)
      .mockRejectedValueOnce(
        new Error("Dashboard request failed"),
      )
      .mockResolvedValue(
        paginate([mockClassroom]),
      );

    renderDashboard();

    expect(
      await screen.findByText(
        "Không thể tải dữ liệu",
      ),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Thử lại",
      }),
    );

    await waitForDashboard();

    expect(getClasses)
      .toHaveBeenCalledTimes(2);
  });

  // Test 11
  it("should display an empty recent history", async () => {
    vi.mocked(getAttendanceHistory)
      .mockResolvedValue(paginate([]));

    renderDashboard();

    await waitForDashboard();

    expect(
      screen.getByText(
        "Bạn chưa có lịch sử điểm danh",
      ),
    ).toBeInTheDocument();

    expect(
      screen.queryByText(mockSession.title),
    ).not.toBeInTheDocument();
  });

  // Test 12
  it("should handle missing classroom details", async () => {
    vi.mocked(getAttendanceHistory)
      .mockResolvedValue(
        paginate([
          {
            ...mockRecord,
            session: {
              ...mockSession,
              class: undefined,
            },
          },
        ]),
      );

    renderDashboard();

    await waitForDashboard();

    expect(
      screen.getByText(mockSession.title),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        `· ${formatDateTime(mockRecord.checkedAt)}`,
      ),
    ).toBeInTheDocument();
  });

  // Test 13
  it("should display a fallback session title", async () => {
    const incompleteRecord = {
      ...mockRecord,
      session: undefined,
    } as unknown as AttendanceHistoryItem;

    vi.mocked(getAttendanceHistory)
      .mockResolvedValue(
        paginate([incompleteRecord]),
      );

    renderDashboard();

    await waitForDashboard();

    expect(
      screen.getByText("Buổi điểm danh"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Có mặt"),
    ).toBeInTheDocument();
  });

  // Test 14
  it("should display zero values for empty statistics", async () => {
    vi.mocked(getClasses)
      .mockResolvedValue(paginate([]));

    vi.mocked(getAttendanceHistory)
      .mockResolvedValue(paginate([]));

    vi.mocked(getSessions)
      .mockResolvedValue(paginate([]));

    renderDashboard();

    await waitForDashboard();

    expect(
      getStatCard("Lớp đang học").getByText("0"),
    ).toBeInTheDocument();

    expect(
      getStatCard("Đã điểm danh").getByText("0"),
    ).toBeInTheDocument();

    expect(
      getStatCard("Buổi đang mở").getByText("0"),
    ).toBeInTheDocument();
  });
});
