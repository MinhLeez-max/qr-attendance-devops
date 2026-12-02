
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import AttendanceStats from "../../components/attendance/AttendanceStats";

import type {
  AttendanceStatistics,
} from "../../types/attendance";

const statistics: AttendanceStatistics = {
  totalStudents: 30,
  present: 20,
  absent: 3,
  pending: 7,
  attendanceRate: 66.67,
};

describe("AttendanceStats", () => {
  it("should display all attendance statistics", () => {
    render(<AttendanceStats statistics={statistics} />);

    expect(screen.getByText("Tổng sinh viên"))
      .toBeInTheDocument();

    expect(screen.getByText("Có mặt"))
      .toBeInTheDocument();

    expect(screen.getByText("Vắng mặt"))
      .toBeInTheDocument();

    expect(screen.getByText("Chưa điểm danh"))
      .toBeInTheDocument();

    for (const value of ["30", "20", "3", "7"]) {
      expect(screen.getByText(value))
        .toBeInTheDocument();
    }
  });

  it("should calculate the attendance rate", () => {
    render(
      <AttendanceStats
        statistics={{
          ...statistics,
          attendanceRate: 0,
        }}
      />,
    );

    expect(screen.getByText("66.7%"))
      .toBeInTheDocument();
  });

  it("should handle zero students", () => {
    render(
      <AttendanceStats
        statistics={{
          totalStudents: 0,
          present: 0,
          absent: 0,
          pending: 0,
          attendanceRate: 0,
        }}
      />,
    );

    expect(screen.getByText("0.0%"))
      .toBeInTheDocument();
  });

  it("should display full attendance", () => {
    render(
      <AttendanceStats
        statistics={{
          totalStudents: 30,
          present: 30,
          absent: 0,
          pending: 0,
          attendanceRate: 100,
        }}
      />,
    );

    expect(screen.getByText("100.0%"))
      .toBeInTheDocument();
  });

  it("should cap the attendance rate at 100 percent", () => {
    const { container } = render(
      <AttendanceStats
        statistics={{
          ...statistics,
          present: 40,
        }}
      />,
    );

    expect(screen.getByText("100.0%"))
      .toBeInTheDocument();

    expect(
      container.querySelector(".bg-green-500"),
    ).toHaveStyle({ width: "100%" });
  });
});
