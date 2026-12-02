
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
  within,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import AttendanceTable from "../../components/attendance/AttendanceTable";

import { downloadCSV } from "../../utils/csv";
import { formatDateTime } from "../../utils/date";

import type {
  AttendanceRecordItem,
} from "../../types/attendance";

vi.mock("../../utils/csv", () => ({
  downloadCSV: vi.fn(),
}));

const items: AttendanceRecordItem[] = [
  {
    student: {
      id: 1,
      fullName: "Nguyễn Văn An",
      email: "an@test.example",
      role: "STUDENT",
      studentCode: "SV001",
    },
    status: "PRESENT",
    checkedAt: "2026-12-02T03:00:00.000Z",
  },
  {
    student: {
      id: 2,
      fullName: "Trần Văn Bình",
      email: "binh@test.example",
      role: "STUDENT",
      studentCode: "SV002",
    },
    status: "PENDING",
    checkedAt: null,
  },
  {
    student: {
      id: 3,
      fullName: "Lê Văn Cường",
      email: "cuong@test.example",
      role: "STUDENT",
      studentCode: null,
    },
    status: "ABSENT",
    checkedAt: null,
  },
];

function renderTable() {
  return render(
    <AttendanceTable
      sessionId={20}
      items={items}
    />,
  );
}

describe("AttendanceTable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render all attendance records", () => {
    renderTable();

    expect(screen.getByRole("table"))
      .toBeInTheDocument();

    expect(screen.getAllByRole("row"))
      .toHaveLength(4);

    for (const item of items) {
      expect(
        screen.getByText(item.student.fullName),
      ).toBeInTheDocument();
    }
  });

  it("should display attendance status labels", () => {
    renderTable();

    const table = within(screen.getByRole("table"));

    expect(table.getByText("Có mặt"))
      .toBeInTheDocument();

    expect(table.getByText("Vắng mặt"))
      .toBeInTheDocument();

    expect(table.getByText("Chưa điểm danh"))
      .toBeInTheDocument();
  });

  it("should display missing student codes and timestamps", () => {
    renderTable();

    const row = screen.getByRole("row", {
      name: /Lê Văn Cường/,
    });

    expect(within(row).getAllByText("—"))
      .toHaveLength(2);

    expect(
      screen.getByText(
        formatDateTime(items[0].checkedAt),
      ),
    ).toBeInTheDocument();
  });

  it("should search students by name", async () => {
    const user = userEvent.setup();

    renderTable();

    await user.type(
      screen.getByPlaceholderText("Tìm sinh viên..."),
      "  NGUYỄN  ",
    );

    expect(screen.getByText("Nguyễn Văn An"))
      .toBeInTheDocument();

    expect(screen.queryByText("Trần Văn Bình"))
      .not.toBeInTheDocument();
  });

  it("should search students by student code", async () => {
    const user = userEvent.setup();

    renderTable();

    await user.type(
      screen.getByPlaceholderText("Tìm sinh viên..."),
      "sv002",
    );

    expect(screen.getByText("Trần Văn Bình"))
      .toBeInTheDocument();

    expect(screen.queryByText("Nguyễn Văn An"))
      .not.toBeInTheDocument();
  });

  it("should filter records by attendance status", async () => {
    const user = userEvent.setup();

    renderTable();

    await user.selectOptions(
      screen.getByRole("combobox"),
      "ABSENT",
    );

    expect(screen.getByText("Lê Văn Cường"))
      .toBeInTheDocument();

    expect(screen.queryByText("Nguyễn Văn An"))
      .not.toBeInTheDocument();
  });

  it("should combine search and status filters", async () => {
    const user = userEvent.setup();

    renderTable();

    await user.type(
      screen.getByPlaceholderText("Tìm sinh viên..."),
      "Văn",
    );

    await user.selectOptions(
      screen.getByRole("combobox"),
      "PRESENT",
    );

    expect(screen.getAllByRole("row"))
      .toHaveLength(2);

    expect(screen.getByText("Nguyễn Văn An"))
      .toBeInTheDocument();
  });

  it("should display an empty message for unmatched searches", async () => {
    const user = userEvent.setup();

    renderTable();

    await user.type(
      screen.getByPlaceholderText("Tìm sinh viên..."),
      "unknown-student",
    );

    expect(
      screen.getByText("Không có dữ liệu phù hợp"),
    ).toBeInTheDocument();
  });

  it("should disable CSV export when no records exist", () => {
    render(
      <AttendanceTable
        sessionId={20}
        items={[]}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: "Xuất CSV",
      }),
    ).toBeDisabled();

    expect(
      screen.getByText("Không có dữ liệu phù hợp"),
    ).toBeInTheDocument();
  });

  it("should export all records even when a filter is active", async () => {
    const user = userEvent.setup();

    renderTable();

    await user.selectOptions(
      screen.getByRole("combobox"),
      "PRESENT",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Xuất CSV",
      }),
    );

    expect(downloadCSV).toHaveBeenCalledTimes(1);

    expect(downloadCSV).toHaveBeenCalledWith(
      "attendance-session-20.csv",
      [
        "Mã sinh viên",
        "Họ và tên",
        "Email",
        "Trạng thái",
        "Thời gian điểm danh",
      ],
      [
        [
          "SV001",
          "Nguyễn Văn An",
          "an@test.example",
          "Có mặt",
          formatDateTime(items[0].checkedAt),
        ],
        [
          "SV002",
          "Trần Văn Bình",
          "binh@test.example",
          "Chưa điểm danh",
          formatDateTime(null),
        ],
        [
          null,
          "Lê Văn Cường",
          "cuong@test.example",
          "Vắng mặt",
          formatDateTime(null),
        ],
      ],
    );
  });
});
