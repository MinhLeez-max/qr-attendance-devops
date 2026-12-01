
import { FileQuestion } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 p-6 text-center">

      <FileQuestion
        size={64}
        className="text-slate-400"
      />

      <h1 className="text-5xl font-bold">
        404
      </h1>

      <p className="text-slate-500">
        Trang bạn tìm kiếm không tồn tại.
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
