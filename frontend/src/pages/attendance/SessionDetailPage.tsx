
import {
  Link,
  useParams
} from "react-router-dom";

import {
  useQuery,
  useMutation,
  useQueryClient
} from "@tanstack/react-query";

import {
  ArrowLeft,
  Lock,
  RefreshCw
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getSessionById,
  getSessionRecords,
  closeSession
} from "../../api/attendance.api";

import { useAuth } from "../../hooks/useAuth";

import DataState from "../../components/DataState";

import QRDisplay from "../../components/attendance/QRDisplay";

import AttendanceStats from "../../components/attendance/AttendanceStats";

import AttendanceTable from "../../components/attendance/AttendanceTable";

import SessionStatusBadge from "../../components/attendance/SessionStatusBadge";

import { formatDateTime } from "../../utils/date";

import { getErrorMessage } from "../../utils/error";

export default function SessionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const sessionId = Number(id);

  const validId =
    Number.isSafeInteger(sessionId) &&
    sessionId > 0;

  const queryClient = useQueryClient();

  const sessionQuery = useQuery({
    queryKey: ["session", user?.id, sessionId],

    queryFn: () =>
      getSessionById(sessionId),

    enabled: validId,

    refetchInterval: (query) =>
      query.state.data?.status === "OPEN"
        ? 5000
        : false
  });

  const isOpen =
    sessionQuery.data?.status === "OPEN";

  const recordsQuery = useQuery({
    queryKey: [
      "session-records",
      user?.id,
      sessionId
    ],

    queryFn: () =>
      getSessionRecords(sessionId),

    enabled: validId && sessionQuery.isSuccess,

    refetchInterval: isOpen ? 3000 : false
  });

  const closeMutation = useMutation({
    mutationFn: () =>
      closeSession(sessionId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["session"]
      });

      await queryClient.invalidateQueries({
        queryKey: ["sessions"]
      });

      await queryClient.invalidateQueries({
        queryKey: ["session-records"]
      });

      await queryClient.invalidateQueries({
        queryKey: ["lecturer-dashboard"]
      });

      toast.success("Đã đóng buổi điểm danh");
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    }
  });

  function handleClose() {
    const confirmed = window.confirm(
      "Bạn có chắc muốn đóng buổi điểm danh? Sinh viên sẽ không thể tiếp tục điểm danh."
    );

    if (confirmed) {
      closeMutation.mutate();
    }
  }

  if (!validId) {
    return (
      <DataState
        type="error"
        message="ID buổi điểm danh không hợp lệ"
      />
    );
  }

  if (sessionQuery.isPending) {
    return <DataState type="loading" />;
  }

  if (sessionQuery.isError) {
    return (
      <DataState
        type="error"
        message={getErrorMessage(sessionQuery.error)}
        onRetry={() => sessionQuery.refetch()}
      />
    );
  }

  const session = sessionQuery.data;

  const canManage =
    user?.role === "LECTURER";

  return (
    <div className="space-y-6">

      <Link
        to="/sessions"
        className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Quay lại danh sách
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold">
            {session.title}
          </h1>

          <p className="mt-2 text-slate-500">
            {session.class?.classCode} - {session.class?.className}
          </p>

          <div className="mt-3">
            <SessionStatusBadge
              status={session.status}
            />
          </div>

        </div>

        {isOpen && canManage && (
          <button
            onClick={handleClose}
            disabled={closeMutation.isPending}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-white disabled:opacity-50"
          >
            <Lock size={18} />

            {closeMutation.isPending
              ? "Đang đóng..."
              : "Đóng buổi điểm danh"}

          </button>
        )}

      </div>

      <div className="grid gap-4 rounded-xl border bg-white p-5 sm:grid-cols-2">

        <div>
          <p className="text-sm text-slate-500">
            Thời gian bắt đầu
          </p>

          <p className="mt-1 font-medium">
            {formatDateTime(session.startTime)}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Thời gian kết thúc
          </p>

          <p className="mt-1 font-medium">
            {formatDateTime(session.endTime)}
          </p>
        </div>

      </div>

      <div
        className={`grid items-start gap-6 ${
          isOpen && canManage
            ? "xl:grid-cols-[340px_minmax(0,1fr)]"
            : "grid-cols-1"
        }`}
      >

        {isOpen &&
          canManage &&
          !closeMutation.isPending && (
            <QRDisplay
              key={sessionId}
              sessionId={sessionId}
            />
          )}

        <div className="min-w-0 space-y-5">

          {!isOpen && (
            <div className="flex items-center gap-3 rounded-xl bg-slate-100 p-4 text-slate-600">

              <Lock size={20} />

              Buổi điểm danh đã kết thúc.
              Không thể tiếp tục điểm danh.

            </div>
          )}

          {isOpen && (
            <div className="flex items-center justify-between">

              <span className="flex items-center gap-2 text-sm text-green-600">

                <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />

                Tự động cập nhật mỗi 3 giây

              </span>

              <button
                onClick={() => recordsQuery.refetch()}
                aria-label="Làm mới kết quả"
                className="rounded-lg border bg-white p-2"
              >

                <RefreshCw
                  size={17}
                  className={
                    recordsQuery.isFetching
                      ? "animate-spin"
                      : ""
                  }
                />

              </button>

            </div>
          )}

          {recordsQuery.isPending ? (
            <DataState type="loading" />

          ) : recordsQuery.isError ? (
            <DataState
              type="error"
              message={getErrorMessage(recordsQuery.error)}
              onRetry={() => recordsQuery.refetch()}
            />

          ) : (
            <>

              <AttendanceStats
                statistics={recordsQuery.data.statistics}
              />

              <AttendanceTable
                sessionId={sessionId}
                items={recordsQuery.data.items}
              />

            </>
          )}

        </div>

      </div>

    </div>
  );
}
