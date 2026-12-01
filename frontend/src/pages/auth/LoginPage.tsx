
import { useState } from "react";

import type { FormEvent } from "react";

import {
  QrCode,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  CheckCircle2
} from "lucide-react";

import {
  Navigate,
  useNavigate
} from "react-router-dom";

import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";

import {
  getErrorMessage
} from "../../utils/error";

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);

    try {
      await login({
        email: email.trim(),
        password
      });

      toast.success("Đăng nhập thành công");

      navigate("/", {
        replace: true
      });

    } catch (error) {
      toast.error(getErrorMessage(error));

    } finally {
      setLoading(false);
    }
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">

      <section className="hidden lg:flex flex-col justify-between bg-blue-950 text-white p-12">

        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <QrCode size={28} />
          </div>

          <span className="text-xl font-bold">
            QR Attendance
          </span>
        </div>

        <div>
          <h1 className="text-5xl font-bold leading-tight">
            Điểm danh thông minh.
            <br />
            Quản lý dễ dàng.
          </h1>

          <p className="mt-6 text-blue-200 text-lg">
            Hệ thống điểm danh sinh viên bằng mã QR.
            Nhanh chóng, bảo mật và chính xác.
          </p>

          <div className="mt-8 space-y-4">
            {[
              "Mã QR có thời hạn",
              "Thống kê theo thời gian thực",
              "Quản lý lớp học tập trung"
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3"
              >
                <CheckCircle2
                  size={20}
                  className="text-blue-400"
                />

                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-blue-300">
          DevOps Project — QR Attendance System
        </p>

      </section>

      <section className="flex items-center justify-center bg-white p-6 sm:p-12">

        <div className="w-full max-w-md">

          <div className="lg:hidden flex items-center gap-3 mb-8">
            <QrCode
              size={32}
              className="text-blue-600"
            />

            <span className="font-bold text-xl">
              QR Attendance
            </span>
          </div>

          <h2 className="text-3xl font-bold">
            Đăng nhập
          </h2>

          <p className="text-slate-500 mt-2">
            Chào mừng bạn quay trở lại.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-6"
          >

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium mb-2"
              >
                Địa chỉ email
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="name@example.com"
                  className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium mb-2"
              >
                Mật khẩu
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  id="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Nhập mật khẩu"
                  className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Ẩn mật khẩu"
                      : "Hiện mật khẩu"
                  }
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-3.5 text-slate-500"
                >
                  {showPassword
                    ? <EyeOff size={20} />
                    : <Eye size={20} />
                  }
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              {loading && (
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
              )}

              {loading
                ? "Đang đăng nhập..."
                : "Đăng nhập"
              }
            </button>

          </form>

          <p className="mt-10 text-center text-xs text-slate-400">
            QR Attendance System · DevOps Project
          </p>

        </div>

      </section>

    </div>
  );
}
