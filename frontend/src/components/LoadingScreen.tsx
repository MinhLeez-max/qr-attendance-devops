
import { LoaderCircle } from "lucide-react";

export default function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">

      <LoaderCircle
        size={40}
        className="animate-spin text-blue-600"
      />

      <p className="text-slate-500">
        Đang tải dữ liệu...
      </p>

    </div>
  );
}
