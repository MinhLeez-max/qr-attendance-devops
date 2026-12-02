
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

describe("Pagination Edge Cases", () => {
  // Test 6
  test("should display the current result range", () => {
    render(
      <Pagination
        pagination={{
          page: 2,
          limit: 10,
          total: 50,
          totalPages: 5,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByText(
        "Hiển thị 11–20 trên 50 kết quả",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText("2 / 5"),
    ).toBeInTheDocument();
  });

  // Test 7
  test("should handle an empty result set", () => {
    render(
      <Pagination
        pagination={{
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByText(
        "Hiển thị 0–0 trên 0 kết quả",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText("1 / 1"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Trang trước",
      }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", {
        name: "Trang sau",
      }),
    ).toBeDisabled();
  });

  // Test 8
  test("should limit the final result range", () => {
    render(
      <Pagination
        pagination={{
          page: 3,
          limit: 10,
          total: 23,
          totalPages: 3,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByText(
        "Hiển thị 21–23 trên 23 kết quả",
      ),
    ).toBeInTheDocument();
  });

  // Test 9
  test("should not navigate before the first page", async () => {
    const user = userEvent.setup();

    const onPageChange = vi.fn();

    render(
      <Pagination
        pagination={{
          page: 1,
          limit: 10,
          total: 50,
          totalPages: 5,
        }}
        onPageChange={onPageChange}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Trang trước",
      }),
    );

    expect(onPageChange)
      .not.toHaveBeenCalled();
  });

  // Test 10
  test("should not navigate beyond the last page", async () => {
    const user = userEvent.setup();

    const onPageChange = vi.fn();

    render(
      <Pagination
        pagination={{
          page: 5,
          limit: 10,
          total: 50,
          totalPages: 5,
        }}
        onPageChange={onPageChange}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Trang sau",
      }),
    );

    expect(onPageChange)
      .not.toHaveBeenCalled();
  });
});

});
