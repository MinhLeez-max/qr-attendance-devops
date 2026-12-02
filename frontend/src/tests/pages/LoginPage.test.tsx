
import {
  describe,
  test,
  expect,
} from "vitest";

import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  MemoryRouter,
  Routes,
  Route,
} from "react-router-dom";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { Toaster } from "react-hot-toast";

import { AuthProvider } from "../../context/AuthProvider";

import LoginPage from "../../pages/auth/LoginPage";

import {
  mockUser,
  mockAccessToken,
} from "../mocks/handlers";

function renderLoginPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },

      mutations: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/login"]}>
        <AuthProvider>
          <Routes>
            <Route
              path="/login"
              element={<LoginPage />}
            />

            <Route
              path="/"
              element={<div>Dashboard Screen</div>}
            />
          </Routes>

          <Toaster />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("LoginPage Component", () => {
  test("should display login form", async () => {
    renderLoginPage();

    expect(
      await screen.findByLabelText(/email/i),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^mật khẩu$/i),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /đăng nhập|sign in|login/i,
      }),
    ).toBeInTheDocument();
  });

  test("should allow user to enter credentials", async () => {
    const user = userEvent.setup();

    renderLoginPage();

    const emailInput =
      await screen.findByLabelText(/email/i);

    const passwordInput =
      screen.getByLabelText(/^mật khẩu$/i);

    await user.type(
      emailInput,
      mockUser.email,
    );

    await user.type(
      passwordInput,
      "TestPassword@123",
    );

    expect(emailInput)
      .toHaveValue(mockUser.email);

    expect(passwordInput)
      .toHaveValue("TestPassword@123");
  });

  test("should login and redirect to dashboard", async () => {
    const user = userEvent.setup();

    renderLoginPage();

    await user.type(
      await screen.findByLabelText(/email/i),
      mockUser.email,
    );

    await user.type(
      screen.getByLabelText(/^mật khẩu$/i),
      "TestPassword@123",
    );

    await user.click(
      screen.getByRole("button", {
        name: /đăng nhập|sign in|login/i,
      }),
    );

    expect(
      await screen.findByText("Dashboard Screen"),
    ).toBeInTheDocument();

    expect(
      localStorage.getItem("accessToken"),
    ).toBe(mockAccessToken);
  });

  test("should reject incorrect credentials", async () => {
    const user = userEvent.setup();

    renderLoginPage();

    await user.type(
      await screen.findByLabelText(/email/i),
      mockUser.email,
    );

    await user.type(
      screen.getByLabelText(/^mật khẩu$/i),
      "wrong-password",
    );

    await user.click(
      screen.getByRole("button", {
        name: /đăng nhập|sign in|login/i,
      }),
    );

    expect(
      await screen.findByText(
        "Invalid email or password",
      ),
    ).toBeInTheDocument();

    expect(
      localStorage.getItem("accessToken"),
    ).toBeNull();

    expect(
      screen.queryByText("Dashboard Screen"),
    ).not.toBeInTheDocument();
  });

  test("should redirect existing authenticated user", async () => {
    localStorage.setItem(
      "accessToken",
      mockAccessToken,
    );

    renderLoginPage();

    await waitFor(() => {
      expect(
        screen.getByText("Dashboard Screen"),
      ).toBeInTheDocument();
    });
  });
});

