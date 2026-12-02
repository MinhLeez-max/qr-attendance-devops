import { Routes, Route } from "react-router-dom";


import UsersPage from "./pages/admin/UsersPage";
import ClassesPage from "./pages/classes/ClassesPage";
import ClassDetailPage from "./pages/classes/ClassDetailPage";

import LoginPage from "./pages/auth/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import ForbiddenPage from "./pages/ForbiddenPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoadingScreen from "./components/LoadingScreen";
import SessionsPage from "./pages/attendance/SessionsPage";
import ScanQRPage from "./pages/student/ScanQRPage";

import AttendanceHistoryPage from "./pages/student/AttendanceHistoryPage";

import SessionDetailPage from "./pages/attendance/SessionDetailPage";

import { useAuth } from "./hooks/useAuth";

function PlaceholderPage({
  title
}: {
  title: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h1 className="text-2xl font-bold">
        {title}
      </h1>

      <p className="text-slate-500 mt-3">
        Chức năng sẽ được xây dựng ở bài tiếp theo.
      </p>
    </div>
  );
}

export default function App() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/403"
        element={<ForbiddenPage />}
      />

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

          {/* Chi tiết lớp học */}
          <Route
            path="classes/:id"
            element={<ClassDetailPage />}
          />

          {/* Quản lý tài khoản - ADMIN */}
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

          {/* Buổi điểm danh - ADMIN, LECTURER */}
          <Route
  element={
    <ProtectedRoute roles={["ADMIN", "LECTURER"]} />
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
          {/* Chức năng dành cho sinh viên */}
          <Route
            element={
              <ProtectedRoute roles={["STUDENT"]} />
            }
          >
            <Route
              path="scan"
              element={
                <PlaceholderPage title="Quét mã QR" />
              }
            />

            <Route
              path="history"
              element={
                <PlaceholderPage title="Lịch sử điểm danh" />
              }
            />
          </Route>

        </Route>
      </Route>

      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  );
}