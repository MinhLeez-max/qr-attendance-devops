
import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import { Link } from "react-router-dom";

import {
  Plus,
  CalendarCheck,
  Eye
} from "lucide-react";

import { getSessions } from "../../api/attendance.api";

import { useAuth } from "../../hooks/useAuth";

import type {
  SessionStatus
} from "../../types/attendance";

import DataState from "../../components/DataState";
import Pagination from "../../components/Pagination";

import SessionStatusBadge from "../../components/attendance/SessionStatusBadge";

import CreateSessionModal from "../../components/attendance/CreateSessionModal";

import { formatDateTime } from "../../utils/date";
import { getErrorMessage } from "../../utils/error";

export default function SessionsPage() {
  const { user } = useAuth();

  const [page, setPage] = useState(1);

  const [status, setStatus] =
    useState<SessionStatus | "">("");

  const [modalOpen, setModalOpen] =
    useState(false);

  const query = useQuery({
    queryKey: [
      "sessions",
      user?.id,
      page,
      status
    ],

    queryFn: () =>
      getSessions({
        page,
        limit: 10,
        status: status || undefined
      }),

    refetchInterval: 10000
  });

  const sessions = query.data?.items ?? [];

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold">
            Buổi điểm danh
          </h1>

          <p className="mt-1 text-slate-500">
            Quản lý các buổi điểm danh bằng mã QR
          </p>
        </div>

        {user?.role === "LECTURER" && (
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-white"
          >
            <Plus size={20} />
            Tạo buổi điểm danh
          </button>
        )}

      </div>

      <div className="flex items-center gap-4 rounded-xl border bg-white p-5">

        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
          <CalendarCheck size={28} />
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Số buổi phù hợp bộ lọc
          </p>

          <p className="text-3xl font-bold">
            {query.data?.pagination.total ?? "—"}
          </p>
        </div>

      </div>

      <div className="overflow-hidden rounded-xl border bg-white">

        <div className="p-4">

          <select
            value={status}
            onChange={(event) => {
              setStatus(
                event.target.value as SessionStatus | ""
              );

              setPage(1);
            }}
            className="rounded-lg border px-4 py-2.5"
          >

            <option value="">Tất cả trạng thái</option>
            <option value="OPEN">Đang mở</option>
            <option value="CLOSED">Đã đóng</option>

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

        ) : sessions.length === 0 ? (
          <DataState type="empty" />

        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Tiêu đề</th>
                  <th className="p-4">Lớp học</th>
                  <th className="p-4">Bắt đầu</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4">Có mặt</th>
                  <th className="p-4">Thao tác</th>
                </tr>
              </thead>

              <tbody>

                {sessions.map((session) => (
                  <tr
                    key={session.id}
                    className="border-t hover:bg-slate-50"
                  >

                    <td className="p-4 font-medium">
                      {session.title}
                    </td>

                    <td className="p-4">
                      {session.class?.classCode ?? session.classId}
                    </td>

                    <td className="p-4">
                      {formatDateTime(session.startTime)}
                    </td>

                    <td className="p-4">
                      <SessionStatusBadge
                        status={session.status}
                      />
                    </td>

                    <td className="p-4">
                      {session._count?.records ?? "—"}
                    </td>

                    <td className="p-4">

                      <Link
                        to={`/sessions/${session.id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-blue-600"
                      >
                        <Eye size={16} />
                        Chi tiết
                      </Link>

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

      {modalOpen && (
        <CreateSessionModal
          onClose={() => setModalOpen(false)}
        />
      )}

    </div>
  );
}
