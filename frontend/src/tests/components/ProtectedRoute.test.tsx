
import {
  describe,
  test,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import {
  MemoryRouter,
  Routes,
  Route,
} from "react-router-dom";

import ProtectedRoute from "../../routes/ProtectedRoute";

import { useAuth } from "../../hooks/useAuth";

import type { Role, User } from "../../types/auth";
vi.mock("../../hooks/useAuth");

vi.mock("../../components/LoadingScreen", () => ({
  default: () => <div>Loading...</div>,
}));

const mockedUseAuth = vi.mocked(useAuth);

type AuthState = ReturnType<typeof useAuth>;

function mockAuth(overrides: Partial<AuthState> = {}) {
  mockedUseAuth.mockReturnValue({
    user: null,
    isLoading: false,
    isAuthenticated: false,
    ...overrides,
  } as AuthState);
}

function createUser(role: Role): User {
  return {
    id: 1,
    fullName: "Test User",
    email: "test@example.com",
    role,
    studentCode: role === "STUDENT" ? "SV001" : null,
  };
}

function renderProtectedRoute(roles?: Role[]) {
  return render(
    <MemoryRouter initialEntries={["/protected"]}>
      <Routes>
        <Route element={<ProtectedRoute roles={roles} />}>
          <Route
            path="/protected"
            element={<div>Protected Content</div>}
          />
        </Route>

        <Route
          path="/login"
          element={<div>Login Page</div>}
        />

        <Route
          path="/403"
          element={<div>Forbidden Page</div>}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("should display loading screen", () => {
    mockAuth({
      isLoading: true,
    });

    renderProtectedRoute();

    expect(
      screen.getByText("Loading..."),
    ).toBeInTheDocument();
  });

  test("should redirect unauthenticated user to login", () => {
    mockAuth();

    renderProtectedRoute();

    expect(
      screen.getByText("Login Page"),
    ).toBeInTheDocument();
  });

  test("should redirect to login when user is missing", () => {
    mockAuth({
      isAuthenticated: true,
      user: null,
    });

    renderProtectedRoute();

    expect(
      screen.getByText("Login Page"),
    ).toBeInTheDocument();
  });

  test("should render content for authenticated user", () => {
    mockAuth({
      user: createUser("STUDENT"),
      isAuthenticated: true,
    });

    renderProtectedRoute();

    expect(
      screen.getByText("Protected Content"),
    ).toBeInTheDocument();
  });

  test("should allow access when role is authorized", () => {
    mockAuth({
      user: createUser("ADMIN"),
      isAuthenticated: true,
    });

    renderProtectedRoute(["ADMIN"]);

    expect(
      screen.getByText("Protected Content"),
    ).toBeInTheDocument();
  });

  test("should redirect unauthorized role to forbidden page", () => {
    mockAuth({
      user: createUser("STUDENT"),
      isAuthenticated: true,
    });

    renderProtectedRoute(["ADMIN"]);

    expect(
      screen.getByText("Forbidden Page"),
    ).toBeInTheDocument();
  });
  test("should allow access when user role matches one of multiple allowed roles", () => {
  mockAuth({
    user: createUser("LECTURER"),
    isAuthenticated: true,
  });

  renderProtectedRoute(["ADMIN", "LECTURER"]);

  expect(
    screen.getByText("Protected Content"),
  ).toBeInTheDocument();
});
});
