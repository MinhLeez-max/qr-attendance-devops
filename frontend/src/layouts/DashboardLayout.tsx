
import { useState } from "react";

import {
  NavLink,
  Outlet,
  useNavigate
} from "react-router-dom";

import {
  QrCode,
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarCheck,
  ScanLine,
  History,
  LogOut,
  Menu,
  X
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import type { Role } from "../types/auth";

import toast from "react-hot-toast";

interface MenuItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: Role[];
}

const menuItems: MenuItem[] = [
  {
    label: "Tổng quan",
    path: "/",
    icon: LayoutDashboard,
    roles: ["ADMIN", "LECTURER", "STUDENT"]
  },
  {
    label: "Tài khoản",
    path: "/users",
    icon: Users,
    roles: ["ADMIN"]
  },
  {
    label: "Lớp học",
    path: "/classes",
    icon: BookOpen,
    roles: ["ADMIN", "LECTURER", "STUDENT"]
  },
  {
    label: "Buổi điểm danh",
    path: "/sessions",
    icon: CalendarCheck,
    roles: ["ADMIN", "LECTURER"]
  },
  {
    label: "Quét mã QR",
    path: "/scan",
    icon: ScanLine,
    roles: ["STUDENT"]
  },
  {
    label: "Lịch sử điểm danh",
    path: "/history",
    icon: History,
    roles: ["STUDENT"]
  }
];

const roleNames: Record<Role, string> = {
  ADMIN: "Quản trị viên",
  LECTURER: "Giảng viên",
  STUDENT: "Sinh viên"
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  if (!user) return null;

  const visibleItems = menuItems.filter(
    (item) => item.roles.includes(user.role)
  );

  function handleLogout() {
    logout();

    toast.success("Đã đăng xuất");

    navigate("/login", {
      replace: true
    });
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {sidebarOpen && (
        <button
          aria-label="Đóng menu"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-40
          w-64 bg-slate-900 text-white
          flex flex-col
          transition-transform
          lg:translate-x-0
          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        <div className="h-20 flex items-center gap-3 px-5 border-b border-slate-800">

          <div className="bg-blue-600 rounded-lg p-2">
            <QrCode size={24} />
          </div>

          <div className="flex-1">
            <p className="font-bold">
              QR Attendance
            </p>

            <p className="text-xs text-slate-400">
              Management System
            </p>
          </div>

          <button
            aria-label="Đóng menu"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>

        </div>

        <nav className="flex-1 p-4 space-y-2">

          <p className="text-xs text-slate-400 px-3 py-2">
            MENU
          </p>

          {visibleItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={20} />

                {item.label}
              </NavLink>
            );
          })}

        </nav>

        <div className="p-4 border-t border-slate-800">

          <div className="flex items-center gap-3 mb-4">

            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold">
              {user.fullName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">
                {user.fullName}
              </p>

              <p className="text-xs text-slate-400">
                {roleNames[user.role]}
              </p>
            </div>

          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-300 hover:bg-slate-800"
          >
            <LogOut size={18} />

            Đăng xuất
          </button>

        </div>

      </aside>

      <div className="lg:ml-64">

        <header className="h-20 sticky top-0 z-20 bg-white border-b border-slate-200 flex items-center justify-between px-5 lg:px-8">

          <div className="flex items-center gap-3">

            <button
              aria-label="Mở menu"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <span className="text-sm text-slate-500">
              Hệ thống điểm danh sinh viên
            </span>

          </div>

          <div className="flex items-center gap-3">

            <div className="hidden sm:block text-right">

              <p className="text-sm font-semibold">
                {user.fullName}
              </p>

              <p className="text-xs text-slate-500">
                {roleNames[user.role]}
              </p>

            </div>

            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              {user.fullName.charAt(0).toUpperCase()}
            </div>

          </div>

        </header>

        <main className="p-5 lg:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
