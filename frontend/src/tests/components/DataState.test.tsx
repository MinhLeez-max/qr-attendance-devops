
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
});
