
import {
  BookOpen,
  CalendarCheck,
  Users,
  ScanLine,
  History,
  ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import AdminDashboard from "./admin/AdminDashboard";
import LecturerDashboard from "./lecturer/LecturerDashboard";
import StudentDashboard from "./student/StudentDashboard";

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;
  
if (user.role === "ADMIN") {
  return <AdminDashboard />;
}

if (user.role === "LECTURER") {
  return <LecturerDashboard />;
}
if (user.role === "STUDENT") {
  return <StudentDashboard />;
}

  const cards = [
    {
      title: "Quản lý tài khoản",
      description: "Xem danh sách tài khoản hệ thống",
      path: "/users",
      icon: Users,
      roles: ["ADMIN"]
    },
    {
      title: "Lớp học",
      description: "Xem danh sách lớp học",
      path: "/classes",
      icon: BookOpen,
      roles: ["ADMIN", "LECTURER", "STUDENT"]
    },
    {
      title: "Buổi điểm danh",
      description: "Quản lý các buổi điểm danh",
      path: "/sessions",
      icon: CalendarCheck,
      roles: ["ADMIN", "LECTURER"]
    },
    {
      title: "Quét mã QR",
      description: "Thực hiện điểm danh bằng mã QR",
      path: "/scan",
      icon: ScanLine,
      roles: ["STUDENT"]
    },
    {
      title: "Lịch sử điểm danh",
      description: "Xem kết quả điểm danh cá nhân",
      path: "/history",
      icon: History,
      roles: ["STUDENT"]
    }
  ].filter((card) =>
    card.roles.includes(user.role)
  );

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold">
          Tổng quan
        </h1>

        <p className="text-slate-500 mt-1">
          Chào mừng bạn đến với hệ thống.
        </p>
      </div>

      <div className="rounded-2xl bg-blue-600 text-white p-6 sm:p-8">

        <p className="text-blue-100 text-sm">
          QR Attendance System
        </p>

        <h2 className="text-2xl font-bold mt-2">
          Xin chào, {user.fullName}!
        </h2>

        <p className="text-blue-100 mt-3">
          Bạn đang đăng nhập với vai trò {user.role}.
        </p>

      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <Link
              key={card.path}
              to={card.path}
              className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow"
            >

              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Icon size={24} />
              </div>

              <h3 className="font-semibold mt-4">
                {card.title}
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                {card.description}
              </p>

              <div className="flex items-center gap-2 text-blue-600 text-sm font-medium mt-5">
                Truy cập
                <ArrowRight size={16} />
              </div>

            </Link>
          );
        })}

      </div>

    </div>
  );
}
