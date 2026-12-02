
import {
  describe,
  test,
  expect,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import SessionStatusBadge from
  "../../components/attendance/SessionStatusBadge";

describe("SessionStatusBadge Component", () => {
  test("should display open session", () => {
    render(
      <SessionStatusBadge status="OPEN" />,
    );

    expect(
      screen.getByText(/đang mở|open/i),
    ).toBeInTheDocument();
  });

  test("should display closed session", () => {
    render(
      <SessionStatusBadge status="CLOSED" />,
    );

    expect(
      screen.getByText(/đã đóng|closed/i),
    ).toBeInTheDocument();
  });
});
