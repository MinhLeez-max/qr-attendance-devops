
import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import { Link } from "react-router-dom";

import {
  BookOpen,
  CalendarCheck,
  QrCode,
  CheckCircle,
  Plus
} from "lucide-react";

import { getClasses } from "../../api/class.api";

import { getSessions } from "../../api/attendance.api";

import { useAuth } from "../../hooks/useAuth";

import DataState from "../../components/DataState";

import CreateSessionModal from "../../components/attendance/CreateSessionModal";

import SessionStatusBadge from "../../components/attendance/SessionStatusBadge";

import { formatDateTime } from "../../utils/date";

async function getDashboardData() {
  const [
    classes,
    sessions,
    openSessions,
    closedSessions
  ] = await Promise.all([
    getClasses({
      page: 1,
      limit: 1
    }),

    getSessions({
      page: 1,
      limit: 5
    }),

    getSessions({
      page: 1,
      limit: 1,
      status: "OPEN"
    }),

    getSessions({
      page: 1,
      limit: 1,
      status: "CLOSED"
    })
  ]);

  return {
    classes: classes.pagination.total,
    sessions: sessions.pagination.total,
    openSessions: openSessions.pagination.total,
    closedSessions: closedSessions.pagination.total,
    recentSessions: sessions.items
  };
}

export default function LecturerDashboard() {
  const { user } = useAuth();

  const [modalOpen, setModalOpen] =
    useState(false);

  const query = useQuery({
    queryKey: ["lecturer-dashboard", user?.id],
    queryFn: getDashboardData,
    refetchInterval: 10000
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
      title: "Lớp phụ trách",
      value: data.classes,
      icon: BookOpen,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Tổng buổi điểm danh",
      value: data.sessions,
      icon: CalendarCheck,
      color: "bg-purple-100 text-purple-600"
    },
    {
      title: "Đang mở",
      value: data.openSessions,
      icon: QrCode,
      color: "bg-green-100 text-green-600"
    },
    {
      title: "Đã kết thúc",
      value: data.closedSessions,
      icon: CheckCircle,
      color: "bg-orange-100 text-orange-600"
    }
  ];

  return (
    <div className="space-y-6">

      <div className="rounded-2xl bg-blue-600 p-6 text-white">

        <p className="text-blue-100">
          Chào mừng giảng viên
        </p>

        <h1 className="mt-2 text-2xl font-bold">
          {user?.fullName}
        </h1>

        <p className="mt-3 text-blue-100">
          Quản lý lớp học và điểm danh sinh viên bằng mã QR.
        </p>

        <button
          onClick={() => setModalOpen(true)}
          className="mt-5 flex items-center gap-2 rounded-lg bg-white px-4 py-3 font-medium text-blue-600"
        >
          <Plus size={20} />
          Tạo buổi điểm danh
        </button>

      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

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

        <div className="flex items-center justify-between">

          <h2 className="font-semibold">
            Buổi điểm danh
          </h2>

          <Link
            to="/sessions"
            className="text-sm text-blue-600"
          >
            Xem tất cả
          </Link>

        </div>

        <div className="mt-4 divide-y divide-slate-100">

          {data.recentSessions.map((session) => (
            <Link
              key={session.id}
              to={`/sessions/${session.id}`}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >

              <div className="flex items-center gap-3">

                <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                  <QrCode size={22} />
                </div>

                <div>
                  <p className="font-medium">
                    {session.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {session.class?.classCode} · {formatDateTime(session.startTime)}
                  </p>
                </div>

              </div>

              <SessionStatusBadge
                status={session.status}
              />

            </Link>
          ))}

          {data.recentSessions.length === 0 && (
            <DataState
              type="empty"
              message="Chưa có buổi điểm danh"
            />
          )}

        </div>

      </div>

      {modalOpen && (
        <CreateSessionModal
          onClose={() => setModalOpen(false)}
        />
      )}

    </div>
  );
}
