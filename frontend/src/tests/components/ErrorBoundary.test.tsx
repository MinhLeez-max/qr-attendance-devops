
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import ErrorBoundary from "../../components/ErrorBoundary";

function HealthyComponent() {
  return <div>Application is working</div>;
}

function BrokenComponent(): never {
  throw new Error("Test rendering error");
}

describe("ErrorBoundary Component", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  // Test 1
  it("should render children when no error occurs", () => {
    render(
      <ErrorBoundary>
        <HealthyComponent />
      </ErrorBoundary>,
    );

    expect(
      screen.getByText("Application is working"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Đã xảy ra lỗi"),
    ).not.toBeInTheDocument();
  });

  // Test 2
  it("should display fallback UI when a child throws", () => {
    vi.spyOn(console, "error")
      .mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(
      screen.getByRole("heading", {
        name: "Đã xảy ra lỗi",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Ứng dụng gặp sự cố/i),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Tải lại trang",
      }),
    ).toBeInTheDocument();
  });

  // Test 3
  it("should derive error state correctly", () => {
    expect(
      ErrorBoundary.getDerivedStateFromError(),
    ).toEqual({
      hasError: true,
    });
  });

  // Test 4
  it("should log rendering errors in development", () => {
    vi.stubEnv("DEV", true);

    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const boundary = new ErrorBoundary({
      children: null,
    });

    const error = new Error("Development error");

    const errorInfo = {
      componentStack: "Test component stack",
    };

    boundary.componentDidCatch(error, errorInfo);

    expect(consoleSpy).toHaveBeenCalledWith(
      "React rendering error:",
      error,
      errorInfo,
    );
  });

  // Test 5
  it("should not log rendering errors in production", () => {
    vi.stubEnv("DEV", false);

    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const boundary = new ErrorBoundary({
      children: null,
    });

    boundary.componentDidCatch(
      new Error("Production error"),
      {
        componentStack: "Test component stack",
      },
    );

    expect(consoleSpy).not.toHaveBeenCalled();
  });
});
