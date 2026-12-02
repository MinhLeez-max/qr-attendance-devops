
import {
  describe,
  test,
  expect,
  vi,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import DataState from "../../components/DataState";

describe("DataState Component", () => {
  test("should display loading state", () => {
    render(
      <DataState
        type="loading"
        message="Đang tải dữ liệu"
      />,
    );

    expect(
      screen.getByText("Đang tải dữ liệu"),
    ).toBeInTheDocument();
  });

  test("should display error state", () => {
    render(
      <DataState
        type="error"
        message="Không thể tải dữ liệu"
      />,
    );

    expect(
      screen.getByText("Không thể tải dữ liệu"),
    ).toBeInTheDocument();
  });

  test("should display empty state", () => {
    render(
      <DataState
        type="empty"
        message="Không có dữ liệu"
      />,
    );

    expect(
      screen.getByText("Không có dữ liệu"),
    ).toBeInTheDocument();
  });

  test("should call retry handler", async () => {
    const user = userEvent.setup();

    const onRetry = vi.fn();

    render(
      <DataState
        type="error"
        message="Request failed"
        onRetry={onRetry}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: /thử lại|retry/i,
      }),
    );

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

describe("DataState Default Messages and Edge Cases", () => {
  // Test 5
  test("should display the default loading message", () => {
    render(
      <DataState type="loading" />,
    );

    expect(
      screen.getByText("Đang tải dữ liệu..."),
    ).toBeInTheDocument();
  });

  // Test 6
  test("should display the default error message", () => {
    render(
      <DataState type="error" />,
    );

    expect(
      screen.getByText("Không thể tải dữ liệu"),
    ).toBeInTheDocument();
  });

  // Test 7
  test("should display the default empty message", () => {
    render(
      <DataState type="empty" />,
    );

    expect(
      screen.getByText("Không có dữ liệu"),
    ).toBeInTheDocument();
  });

  // Test 8
  test("should hide retry when no handler is provided", () => {
    render(
      <DataState type="error" />,
    );

    expect(
      screen.queryByRole("button", {
        name: "Thử lại",
      }),
    ).not.toBeInTheDocument();
  });

  // Test 9
  test("should hide retry during loading", () => {
    render(
      <DataState
        type="loading"
        onRetry={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("button", {
        name: "Thử lại",
      }),
    ).not.toBeInTheDocument();
  });

  // Test 10
  test("should hide retry in the empty state", () => {
    render(
      <DataState
        type="empty"
        onRetry={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("button", {
        name: "Thử lại",
      }),
    ).not.toBeInTheDocument();
  });
});

});
