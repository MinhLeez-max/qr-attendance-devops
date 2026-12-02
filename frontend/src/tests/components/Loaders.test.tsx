
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import LoadingScreen from "../../components/LoadingScreen";
import PageLoader from "../../components/PageLoader";

describe("LoadingScreen Component", () => {
  // Test 1
  it("should display the loading message", () => {
    render(<LoadingScreen />);

    expect(
      screen.getByText("Đang tải dữ liệu..."),
    ).toBeInTheDocument();
  });

  // Test 2
  it("should display a loading spinner", () => {
    const { container } = render(
      <LoadingScreen />,
    );

    const spinner =
      container.querySelector("svg.animate-spin");

    expect(spinner).toBeInTheDocument();
  });
});

describe("PageLoader Component", () => {
  // Test 3
  it("should display the page loading message", () => {
    render(<PageLoader />);

    expect(
      screen.getByText("Đang tải trang..."),
    ).toBeInTheDocument();
  });

  // Test 4
  it("should expose an accessible loading status", () => {
    render(<PageLoader />);

    expect(
      screen.getByRole("status"),
    ).toHaveTextContent("Đang tải trang...");
  });
});
