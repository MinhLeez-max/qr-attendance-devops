
import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 p-6 text-center">

      <ShieldAlert
        size={64}
        className="text-red-500"
      />

      <h1 className="text-5xl font-bold">
        403
      </h1>

      <h2 className="text-xl font-semibold">
        Không có quyền truy cập
      </h2>

      <p className="text-slate-500">
        Bạn không được phép truy cập trang này.
      </p>

      <Link
        to="/"
        className="bg-blue-600 text-white rounded-lg px-6 py-3"
      >
        Về trang chủ
      </Link>

    </div>
  );
}
