
import { LoaderCircle } from "lucide-react";

export default function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-[300px] flex-col items-center justify-center gap-4"
    >
      <LoaderCircle
        size={40}
        className="animate-spin text-blue-600"
      />

      <p className="text-sm text-slate-500">
        Đang tải trang...
      </p>
    </div>
  );
}
