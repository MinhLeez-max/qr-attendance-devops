
import { useQuery } from "@tanstack/react-query";

import { Link } from "react-router-dom";

import {
  BookOpen,
  CheckCircle,
  CalendarCheck,
  QrCode,
  History
} from "lucide-react";

import { getClasses } from "../../api/class.api";

import {
  getSessions,
  getAttendanceHistory
} from "../../api/attendance.api";

import { useAuth } from "../../hooks/useAuth";

import DataState from "../../components/DataState";

import { formatDateTime } from "../../utils/date";

async function getDashboardData() {
  const [
    classes,
    history,
    openSessions
  ] = await Promise.all([
    getClasses({
      page: 1,
      limit: 1
    }),

    getAttendanceHistory({
      page: 1,
      limit: 5
    }),

    getSessions({
      page: 1,
      limit: 1,
      status: "OPEN"
    })
  ]);

  return {
    totalClasses: classes.pagination.total,

    totalAttendance: history.pagination.total,

    openSessions: openSessions.pagination.total,

    recentHistory: history.items
  };
}

export default function StudentDashboard() {
  const { user } = useAuth();

  const query = useQuery({
    queryKey: ["student-dashboard", user?.id],

    queryFn: getDashboardData,

    refetchInterval: 15000
  });

  if (query.isPending) {
    return <DataState type="loading" />;
  }

  if (query.isError) {
    return (
      <DataState
        type="error"
        onRetry={() => query.refetch()}
      />
    );
  }

  const data = query.data;

  const cards = [
    {
      title: "Lớp đang học",
      value: data.totalClasses,
      icon: BookOpen,
      color: "bg-blue-100 text-blue-600"
    },

    {
      title: "Đã điểm danh",
      value: data.totalAttendance,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600"
    },

    {
      title: "Buổi đang mở",
      value: data.openSessions,
      icon: CalendarCheck,
      color: "bg-orange-100 text-orange-600"
    }
  ];

  return (
    <div className="space-y-6">

      <div className="rounded-2xl bg-blue-600 p-6 text-white">

        <p className="text-blue-100">
          Chào mừng sinh viên
        </p>

        <h1 className="mt-2 text-2xl font-bold">
          {user?.fullName}
        </h1>

        <p className="mt-2 text-blue-100">
          Mã sinh viên: {user?.studentCode}
        </p>

        <Link
          to="/scan"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-medium text-blue-600"
        >
          <QrCode size={22} />
          Quét mã QR điểm danh
        </Link>

      </div>

      <div className="grid gap-4 sm:grid-cols-3">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border bg-white p-5"
            >

              <div className={`inline-flex rounded-xl p-3 ${card.color}`}>

                <Icon size={24} />

              </div>

              <p className="mt-3 text-sm text-slate-500">
                {card.title}
              </p>

              <p className="mt-2 text-3xl font-bold">
                {card.value}
              </p>

            </div>
          );
        })}

      </div>

      <div className="rounded-xl border bg-white p-5">

        <div className="flex items-center justify-between gap-3">

          <h2 className="flex items-center gap-2 font-semibold">

            <History size={20} />

            Điểm danh gần đây

          </h2>

          <Link
            to="/history"
            className="text-sm text-blue-600"
          >
            Xem tất cả
          </Link>

        </div>

        <div className="mt-4 divide-y">

          {data.recentHistory.map((record) => (
            <div
              key={record.id}
              className="flex items-center justify-between gap-3 py-4"
            >

              <div>

                <p className="font-medium">
                  {record.session?.title ?? "Buổi điểm danh"}
                </p>

                <p className="mt-1 text-xs text-slate-500">

                  {record.session?.class?.classCode}

                  {" · "}

                  {formatDateTime(record.checkedAt)}

                </p>

              </div>

              <span className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
                Có mặt
              </span>

            </div>
          ))}

          {data.recentHistory.length === 0 && (
            <DataState
              type="empty"
              message="Bạn chưa có lịch sử điểm danh"
            />
          )}

        </div>

      </div>

    </div>
  );
}
