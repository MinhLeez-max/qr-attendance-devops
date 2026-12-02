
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

import Pagination from "../../components/Pagination";

const pagination = {
  page: 2,
  limit: 10,
  total: 50,
  totalPages: 5,
};

describe("Pagination Component", () => {
  test("should render pagination buttons", () => {
    render(
      <Pagination
        pagination={pagination}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getAllByRole("button").length,
    ).toBeGreaterThanOrEqual(2);
  });

  test("should navigate to next page", async () => {
    const user = userEvent.setup();

    const onPageChange = vi.fn();

    render(
      <Pagination
        pagination={pagination}
        onPageChange={onPageChange}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: /sau|tiếp|next/i,
      }),
    );

    expect(onPageChange)
      .toHaveBeenCalledWith(3);
  });

  test("should navigate to previous page", async () => {
    const user = userEvent.setup();

    const onPageChange = vi.fn();

    render(
      <Pagination
        pagination={pagination}
        onPageChange={onPageChange}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: /trước|previous/i,
      }),
    );

    expect(onPageChange)
      .toHaveBeenCalledWith(1);
  });

  test("should disable previous on first page", () => {
    render(
      <Pagination
        pagination={{
          ...pagination,
          page: 1,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: /trước|previous/i,
      }),
    ).toBeDisabled();
  });

  test("should disable next on last page", () => {
    render(
      <Pagination
        pagination={{
          ...pagination,
          page: 5,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: /sau|tiếp|next/i,
      }),
    ).toBeDisabled();
  });
});
