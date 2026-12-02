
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

import AttendanceHistoryPage from "../../pages/student/AttendanceHistoryPage";

import { getAttendanceHistory } from "../../api/attendance.api";
import { getClasses } from "../../api/class.api";
import { getErrorMessage } from "../../utils/error";
import { formatDateTime } from "../../utils/date";

import {
  mockClassroom,
  mockStudent,
  paginate,
} from "../mocks/classroom.fixtures";

import type {
  AttendanceHistoryItem,
} from "../../types/attendance";

vi.mock("../../api/attendance.api", () => ({
  getAttendanceHistory: vi.fn(),
}));

vi.mock("../../api/class.api", () => ({
  getClasses: vi.fn(),
}));

vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({
    user: {
      id: 3,
      fullName: "Test Student",
      role: "STUDENT",
      studentCode: "SV003",
    },
  }),
}));

const record: AttendanceHistoryItem = {
  id: 1,
  sessionId: 20,
  studentId: mockStudent.id,
  checkedAt: "2026-12-02T03:00:30.000Z",
  session: {
    id: 20,
    classId: mockClassroom.id,
    title: "DevOps - Buổi 1",
    status: "CLOSED",
    startTime: "2026-12-02T03:00:00.000Z",
    endTime: "2026-12-02T04:00:00.000Z",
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
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AttendanceHistoryPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function waitForRecords() {
  await screen.findByText("DevOps - Buổi 1");
}

describe("AttendanceHistoryPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(getClasses).mockResolvedValue(
      paginate([mockClassroom]),
    );

    vi.mocked(getAttendanceHistory).mockResolvedValue(
      paginate([record]),
    );
  });

  // Test 1
  it("should render the page heading and scan link", async () => {
    renderPage();

    expect(
      screen.getByRole("heading", {
        name: "Lịch sử điểm danh",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: "Quét QR",
      }),
    ).toHaveAttribute("href", "/scan");

    await waitForRecords();
  });

  // Test 2
  it("should load attendance history and classroom options", async () => {
    renderPage();

    await waitForRecords();

    expect(getAttendanceHistory).toHaveBeenCalledWith({
      page: 1,
      limit: 10,
      classId: undefined,
    });

    expect(getClasses).toHaveBeenCalledWith({
      page: 1,
      limit: 100,
    });

    expect(
      await screen.findByRole("option", {
        name: "DEVOPS01 - DevOps Fundamentals",
      }),
    ).toBeInTheDocument();
  });

  // Test 3
  it("should render attendance record details", async () => {
    renderPage();

    await waitForRecords();

    const table = within(screen.getByRole("table"));

    expect(table.getByText("DEVOPS01"))
      .toBeInTheDocument();

    expect(table.getByText("DevOps Fundamentals"))
      .toBeInTheDocument();

    expect(table.getByText("DevOps - Buổi 1"))
      .toBeInTheDocument();

    expect(table.getByText("Có mặt"))
      .toBeInTheDocument();

    expect(
      table.getByText(formatDateTime(record.checkedAt)),
    ).toBeInTheDocument();
  });

  // Test 4
  it("should display the loading state", async () => {
    let resolveRequest!: (
      value: Awaited<ReturnType<typeof getAttendanceHistory>>
    ) => void;

    vi.mocked(getAttendanceHistory).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    renderPage();

    expect(
      screen.getByText("Đang tải dữ liệu..."),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(getAttendanceHistory).toHaveBeenCalled();
    });

    resolveRequest(paginate([record]));

    await waitForRecords();
  });

  // Test 5
  it("should display an empty attendance history", async () => {
    vi.mocked(getAttendanceHistory).mockResolvedValue(
      paginate([]),
    );

    renderPage();

    expect(
      await screen.findByText(
        "Chưa có lịch sử điểm danh",
      ),
    ).toBeInTheDocument();

    expect(screen.queryByRole("table"))
      .not.toBeInTheDocument();
  });

  // Test 6
  it("should handle request errors and retry successfully", async () => {
    const user = userEvent.setup();

    const error = new Error("History request failed");

    vi.mocked(getAttendanceHistory)
      .mockRejectedValueOnce(error)
      .mockResolvedValue(paginate([record]));

    renderPage();

    expect(
      await screen.findByText(getErrorMessage(error)),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Thử lại",
      }),
    );

    await waitForRecords();

    expect(getAttendanceHistory)
      .toHaveBeenCalledTimes(2);
  });

  // Test 7
  it("should filter history by classroom", async () => {
    const user = userEvent.setup();

    renderPage();

    await waitForRecords();

    await screen.findByRole("option", {
      name: "DEVOPS01 - DevOps Fundamentals",
    });

    await user.selectOptions(
      screen.getByRole("combobox"),
      String(mockClassroom.id),
    );

    await waitFor(() => {
      expect(getAttendanceHistory)
        .toHaveBeenLastCalledWith({
          page: 1,
          limit: 10,
          classId: mockClassroom.id,
        });
    });
  });

  // Test 8
  it("should clear the classroom filter", async () => {
    const user = userEvent.setup();

    renderPage();

    await waitForRecords();

    await screen.findByRole("option", {
      name: "DEVOPS01 - DevOps Fundamentals",
    });

    const select = screen.getByRole("combobox");

    await user.selectOptions(
      select,
      String(mockClassroom.id),
    );

    await waitFor(() => {
      expect(getAttendanceHistory)
        .toHaveBeenLastCalledWith({
          page: 1,
          limit: 10,
          classId: mockClassroom.id,
        });
    });

    await user.selectOptions(select, "");

    await waitFor(() => {
      expect(getAttendanceHistory)
        .toHaveBeenLastCalledWith({
          page: 1,
          limit: 10,
          classId: undefined,
        });
    });
  });

  // Test 9
  it("should navigate to the next history page", async () => {
    const user = userEvent.setup();

    vi.mocked(getAttendanceHistory).mockImplementation(
      async (params = {}) => ({
        items: [record],
        pagination: {
          page: params.page ?? 1,
          limit: 10,
          total: 25,
          totalPages: 3,
        },
      }),
    );

    renderPage();

    await waitForRecords();

    await user.click(
      screen.getByRole("button", {
        name: "Trang sau",
      }),
    );

    await waitFor(() => {
      expect(getAttendanceHistory)
        .toHaveBeenLastCalledWith({
          page: 2,
          limit: 10,
          classId: undefined,
        });
    });

    expect(
      await screen.findByText("2 / 3"),
    ).toBeInTheDocument();
  });

  // Test 10
  it("should reset pagination when changing classrooms", async () => {
    const user = userEvent.setup();

    vi.mocked(getAttendanceHistory).mockImplementation(
      async (params = {}) => ({
        items: [record],
        pagination: {
          page: params.page ?? 1,
          limit: 10,
          total: 25,
          totalPages: 3,
        },
      }),
    );

    renderPage();

    await waitForRecords();

    await screen.findByRole("option", {
      name: "DEVOPS01 - DevOps Fundamentals",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Trang sau",
      }),
    );

    await screen.findByText("2 / 3");

    await user.selectOptions(
      screen.getByRole("combobox"),
      String(mockClassroom.id),
    );

    await waitFor(() => {
      expect(getAttendanceHistory)
        .toHaveBeenLastCalledWith({
          page: 1,
          limit: 10,
          classId: mockClassroom.id,
        });
    });
  });

  // Test 11
  it("should handle missing classroom information", async () => {
    vi.mocked(getAttendanceHistory).mockResolvedValue(
      paginate([
        {
          ...record,
          session: {
            ...record.session,
            class: undefined,
          },
        },
      ]),
    );

    renderPage();

    await waitForRecords();

    const table = within(screen.getByRole("table"));

    expect(table.getByText("—"))
      .toBeInTheDocument();
  });
});
