
import { useState } from "react";

import {
  Download,
  Search
} from "lucide-react";

import type {
  AttendanceRecordItem
} from "../../types/attendance";

import { formatDateTime } from "../../utils/date";
import { downloadCSV } from "../../utils/csv";

interface Props {
  sessionId: number;
  items: AttendanceRecordItem[];
}

const statusLabels = {
  PRESENT: "Có mặt",
  ABSENT: "Vắng mặt",
  PENDING: "Chưa điểm danh"
};

const statusStyles = {
  PRESENT: "bg-green-100 text-green-700",
  ABSENT: "bg-red-100 text-red-700",
  PENDING: "bg-orange-100 text-orange-700"
};

export default function AttendanceTable({
  sessionId,
  items
}: Props) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const filteredItems = items.filter((item) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      item.student.fullName.toLowerCase().includes(keyword) ||
      (item.student.studentCode ?? "")
        .toLowerCase()
        .includes(keyword);

    const matchesStatus =
      !status || item.status === status;

    return matchesSearch && matchesStatus;
  });

  function exportCSV() {
    downloadCSV(
      `attendance-session-${sessionId}.csv`,

      [
        "Mã sinh viên",
        "Họ và tên",
        "Email",
        "Trạng thái",
        "Thời gian điểm danh"
      ],

      items.map((item) => [
        item.student.studentCode,
        item.student.fullName,
        item.student.email,
        statusLabels[item.status],
        formatDateTime(item.checkedAt)
      ])
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-white">

      <div className="flex flex-wrap items-center justify-between gap-3 p-5">

        <div>
          <h2 className="font-semibold">
            Kết quả điểm danh
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Danh sách sinh viên trong buổi điểm danh
          </p>
        </div>

        <button
          onClick={exportCSV}
          disabled={items.length === 0}
          className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm disabled:opacity-50"
        >
          <Download size={16} />
          Xuất CSV
        </button>

      </div>

      <div className="flex flex-wrap gap-3 px-5 pb-4">

        <div className="relative min-w-[180px] flex-1">

          <Search
            size={17}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Tìm sinh viên..."
            className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm"
          />

        </div>

        <select
          value={status}
          onChange={(event) =>
            setStatus(event.target.value)
          }
          className="rounded-lg border px-3 text-sm"
        >
          <option value="">Tất cả</option>
          <option value="PRESENT">Có mặt</option>
          <option value="PENDING">Chưa điểm danh</option>
          <option value="ABSENT">Vắng mặt</option>
        </select>

      </div>

      <div className="overflow-x-auto">

        <table className="w-full text-left text-sm">

          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-4">Mã SV</th>
              <th className="p-4">Họ tên</th>
              <th className="p-4">Trạng thái</th>
              <th className="p-4">Thời gian</th>
            </tr>
          </thead>

          <tbody>

            {filteredItems.map((item) => (
              <tr
                key={item.student.id}
                className="border-t border-slate-100"
              >

                <td className="p-4">
                  {item.student.studentCode ?? "—"}
                </td>

                <td className="p-4 font-medium">
                  {item.student.fullName}
                </td>

                <td className="p-4">

                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[item.status]}`}
                  >
                    {statusLabels[item.status]}
                  </span>

                </td>

                <td className="p-4">
                  {formatDateTime(item.checkedAt)}
                </td>

              </tr>
            ))}

            {filteredItems.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-10 text-center text-slate-500"
                >
                  Không có dữ liệu phù hợp
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}
