
import type {
  SessionStatus
} from "../../types/attendance";

interface Props {
  status: SessionStatus;
}

export default function SessionStatusBadge({
  status
}: Props) {
  const isOpen = status === "OPEN";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
        isOpen
          ? "bg-green-100 text-green-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isOpen
            ? "bg-green-500"
            : "bg-slate-400"
        }`}
      />

      {isOpen ? "Đang mở" : "Đã đóng"}
    </span>
  );
}
