
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

import LoadingScreen from "./components/LoadingScreen";
import PageLoader from "./components/PageLoader";

import { useAuth } from "./hooks/useAuth";

// ==============================
// LAZY LOADING - COMMON PAGES
// ==============================

const LoginPage = lazy(
  () => import("./pages/auth/LoginPage")
);

const DashboardPage = lazy(
  () => import("./pages/DashboardPage")
);

const ForbiddenPage = lazy(
  () => import("./pages/ForbiddenPage")
);

const NotFoundPage = lazy(
  () => import("./pages/NotFoundPage")
);

// ==============================
// LAZY LOADING - ADMIN
// ==============================

const UsersPage = lazy(
  () => import("./pages/admin/UsersPage")
);

// ==============================
// LAZY LOADING - CLASSES
// ==============================

const ClassesPage = lazy(
  () => import("./pages/classes/ClassesPage")
);

const ClassDetailPage = lazy(
  () => import("./pages/classes/ClassDetailPage")
);

// ==============================
// LAZY LOADING - ATTENDANCE
// ==============================

const SessionsPage = lazy(
  () => import("./pages/attendance/SessionsPage")
);

const SessionDetailPage = lazy(
  () => import("./pages/attendance/SessionDetailPage")
);

// ==============================
// LAZY LOADING - STUDENT
// ==============================

const ScanQRPage = lazy(
  () => import("./pages/student/ScanQRPage")
);

const AttendanceHistoryPage = lazy(
  () => import("./pages/student/AttendanceHistoryPage")
);

// ==============================
// APP
// ==============================

export default function App() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>

        {/* Public Routes */}

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/403"
          element={<ForbiddenPage />}
        />

        {/* Protected Routes */}

        <Route element={<ProtectedRoute />}>

          <Route element={<DashboardLayout />}>

            {/* Dashboard */}

            <Route
              index
              element={<DashboardPage />}
            />

            {/* Quản lý lớp học */}

            <Route
              path="classes"
              element={<ClassesPage />}
            />

            <Route
              path="classes/:id"
              element={<ClassDetailPage />}
            />

            {/* ADMIN */}

            <Route
              element={
                <ProtectedRoute roles={["ADMIN"]} />
              }
            >
              <Route
                path="users"
                element={<UsersPage />}
              />
            </Route>

            {/* ADMIN & LECTURER */}

            <Route
              element={
                <ProtectedRoute
                  roles={["ADMIN", "LECTURER"]}
                />
              }
            >
              <Route
                path="sessions"
                element={<SessionsPage />}
              />

              <Route
                path="sessions/:id"
                element={<SessionDetailPage />}
              />
            </Route>

            {/* STUDENT */}

            <Route
              element={
                <ProtectedRoute roles={["STUDENT"]} />
              }
            >
              <Route
                path="scan"
                element={<ScanQRPage />}
              />

              <Route
                path="history"
                element={<AttendanceHistoryPage />}
              />
            </Route>

          </Route>

        </Route>

        {/* Not Found */}

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Routes>
    </Suspense>
  );
}
