
import {
  LoaderCircle,
  AlertCircle,
  Inbox
} from "lucide-react";

interface Props {
  type: "loading" | "error" | "empty";
  message?: string;
  onRetry?: () => void;
}

export default function DataState({
  type,
  message,
  onRetry
}: Props) {
  const Icon =
    type === "loading"
      ? LoaderCircle
      : type === "error"
        ? AlertCircle
        : Inbox;

  const defaultMessage = {
    loading: "Đang tải dữ liệu...",
    error: "Không thể tải dữ liệu",
    empty: "Không có dữ liệu"
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">

      <Icon
        size={36}
        className={
          type === "loading"
            ? "animate-spin text-blue-600"
            : type === "error"
              ? "text-red-500"
              : "text-slate-400"
        }
      />

      <p className="text-sm">
        {message || defaultMessage[type]}
      </p>

      {type === "error" && onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          Thử lại
        </button>
      )}

    </div>
  );
}
