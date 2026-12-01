
import {
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import type {
  Pagination as PaginationType
} from "../types/api";

interface Props {
  pagination: PaginationType;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  pagination,
  onPageChange
}: Props) {
  const { page, limit, total, totalPages } =
    pagination;

  const start =
    total === 0 ? 0 : (page - 1) * limit + 1;

  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-t border-slate-200">

      <p className="text-sm text-slate-500">
        Hiển thị {start}–{end} trên {total} kết quả
      </p>

      <div className="flex items-center gap-2">

        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="p-2 border rounded-lg disabled:opacity-40"
          aria-label="Trang trước"
        >
          <ChevronLeft size={18} />
        </button>

        <span className="text-sm px-3">
          {page} / {Math.max(totalPages, 1)}
        </span>

        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="p-2 border rounded-lg disabled:opacity-40"
          aria-label="Trang sau"
        >
          <ChevronRight size={18} />
        </button>

      </div>

    </div>
  );
}
