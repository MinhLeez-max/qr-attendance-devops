
import { lazy } from "react";

import { useAuth } from "../hooks/useAuth";

// Lazy Loading - Admin
const AdminDashboard = lazy(
  () => import("./admin/AdminDashboard")
);

// Lazy Loading - Lecturer
const LecturerDashboard = lazy(
  () => import("./lecturer/LecturerDashboard")
);

// Lazy Loading - Student
const StudentDashboard = lazy(
  () => import("./student/StudentDashboard")
);

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  switch (user.role) {
    case "ADMIN":
      return <AdminDashboard />;

    case "LECTURER":
      return <LecturerDashboard />;

    case "STUDENT":
      return <StudentDashboard />;

    default:
      return (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-lg font-semibold text-red-700">
            Vai trò không hợp lệ
          </h2>

          <p className="mt-2 text-sm text-red-600">
            Tài khoản của bạn không có quyền truy cập Dashboard.
          </p>
        </div>
      );
  }
}
