
import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">

      <div className="max-w-md text-center">

        <h1 className="text-8xl font-bold text-blue-600">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-semibold text-slate-900">
          Không tìm thấy trang
        </h2>

        <p className="mt-3 text-slate-500">
          Trang bạn đang truy cập không tồn tại
          hoặc đã được di chuyển.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Home size={20} />

          Về trang chủ
        </Link>

      </div>

    </div>
  );
}
