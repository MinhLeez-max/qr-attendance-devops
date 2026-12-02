
import { Link } from "react-router-dom";
import { ShieldAlert, Home } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">

      <div className="max-w-md text-center">

        <ShieldAlert
          size={72}
          className="mx-auto text-red-500"
        />

        <h1 className="mt-5 text-6xl font-bold text-red-600">
          403
        </h1>

        <h2 className="mt-4 text-2xl font-semibold text-slate-900">
          Không có quyền truy cập
        </h2>

        <p className="mt-3 text-slate-500">
          Tài khoản của bạn không có quyền
          sử dụng chức năng này.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Home size={20} />

          Về Dashboard
        </Link>

      </div>

    </div>
  );
}
