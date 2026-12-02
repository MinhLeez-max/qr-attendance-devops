
import {
  describe,
  test,
  expect,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import RoleBadge from "../../components/RoleBadge";

describe("RoleBadge Component", () => {
  test("should display admin role", () => {
    render(<RoleBadge role="ADMIN" />);

    expect(
      screen.getByText(/admin|quản trị/i),
    ).toBeInTheDocument();
  });

  test("should display lecturer role", () => {
    render(<RoleBadge role="LECTURER" />);

    expect(
      screen.getByText(/lecturer|giảng viên/i),
    ).toBeInTheDocument();
  });

  test("should display student role", () => {
    render(<RoleBadge role="STUDENT" />);

    expect(
      screen.getByText(/student|sinh viên/i),
    ).toBeInTheDocument();
  });
});
