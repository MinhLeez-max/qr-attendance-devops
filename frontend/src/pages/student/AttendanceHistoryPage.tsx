
import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import {
  History,
  CheckCircle,
  QrCode
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  getAttendanceHistory
} from "../../api/attendance.api";

import { getClasses } from "../../api/class.api";

import { useAuth } from "../../hooks/useAuth";

import DataState from "../../components/DataState";

import Pagination from "../../components/Pagination";

import { formatDateTime } from "../../utils/date";

import { getErrorMessage } from "../../utils/error";

export default function AttendanceHistoryPage() {
  const { user } = useAuth();

  const [page, setPage] = useState(1);

  const [classId, setClassId] =
    useState("");

  const classesQuery = useQuery({
    queryKey: ["history-classes", user?.id],

    queryFn: () =>
      getClasses({
        page: 1,
        limit: 100
      })
  });

  const query = useQuery({
    queryKey: [
      "attendance-history",
      user?.id,
      page,
      classId
    ],

    queryFn: () =>
      getAttendanceHistory({
        page,
        limit: 10,
        classId: classId
          ? Number(classId)
          : undefined
      })
  });

  const records = query.data?.items ?? [];

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="flex items-center gap-2 text-2xl font-bold">

            <History className="text-blue-600" />

            Lịch sử điểm danh

          </h1>

          <p className="mt-2 text-slate-500">
            Các buổi bạn đã điểm danh thành công
          </p>

        </div>

        <Link
          to="/scan"
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-white"
        >
          <QrCode size={20} />
          Quét QR
        </Link>

      </div>

      <div className="flex items-center gap-4 rounded-xl border bg-white p-5">

        <div className="rounded-xl bg-green-100 p-3 text-green-600">

          <CheckCircle size={28} />

        </div>

        <div>

          <p className="text-sm text-slate-500">
            Số lần điểm danh theo bộ lọc
          </p>

          <p className="mt-1 text-3xl font-bold">
            {query.data?.pagination.total ?? "—"}
          </p>

        </div>

      </div>

      <div className="overflow-hidden rounded-xl border bg-white">

        <div className="p-4">

          <select
            value={classId}
            onChange={(event) => {
              setClassId(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border px-4 py-3 sm:w-auto"
          >

            <option value="">
              Tất cả lớp học
            </option>

            {classesQuery.data?.items.map(
              (classroom) => (
                <option
                  key={classroom.id}
                  value={classroom.id}
                >
                  {classroom.classCode} - {classroom.className}
                </option>
              )
            )}

          </select>

        </div>

        {query.isPending ? (
          <DataState type="loading" />

        ) : query.isError ? (
          <DataState
            type="error"
            message={getErrorMessage(query.error)}
            onRetry={() => query.refetch()}
          />

        ) : records.length === 0 ? (
          <DataState
            type="empty"
            message="Chưa có lịch sử điểm danh"
          />

        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-600">

                <tr>
                  <th className="p-4">Lớp học</th>
                  <th className="p-4">Buổi điểm danh</th>
                  <th className="p-4">Thời gian</th>
                  <th className="p-4">Trạng thái</th>
                </tr>

              </thead>

              <tbody>

                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="border-t hover:bg-slate-50"
                  >

                    <td className="p-4">

                      <p className="font-medium">
                        {record.session?.class?.classCode ?? "—"}
                      </p>

                      <p className="text-xs text-slate-500">
                        {record.session?.class?.className}
                      </p>

                    </td>

                    <td className="p-4">
                      {record.session?.title ?? "—"}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {formatDateTime(record.checkedAt)}
                    </td>

                    <td className="p-4">

                      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">

                        <CheckCircle size={14} />

                        Có mặt

                      </span>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

        {query.data && (
          <Pagination
            pagination={query.data.pagination}
            onPageChange={setPage}
          />
        )}

      </div>

    </div>
  );
}
