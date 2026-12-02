
import {
  Users,
  UserCheck,
  UserX,
  Clock
} from "lucide-react";

import type {
  AttendanceStatistics
} from "../../types/attendance";

interface Props {
  statistics: AttendanceStatistics;
}

export default function AttendanceStats({
  statistics
}: Props) {
  const cards = [
    {
      title: "Tổng sinh viên",
      value: statistics.totalStudents,
      icon: Users,
      color: "text-blue-600 bg-blue-100"
    },
    {
      title: "Có mặt",
      value: statistics.present,
      icon: UserCheck,
      color: "text-green-600 bg-green-100"
    },
    {
      title: "Chưa điểm danh",
      value: statistics.pending,
      icon: Clock,
      color: "text-orange-600 bg-orange-100"
    },
    {
      title: "Vắng mặt",
      value: statistics.absent,
      icon: UserX,
      color: "text-red-600 bg-red-100"
    }
  ];

  const rate = statistics.totalStudents > 0
    ? Math.min(
        100,
        statistics.present /
          statistics.totalStudents * 100
      )
    : 0;

  return (
    <div className="space-y-4">

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border bg-white p-4"
            >

              <div className={`inline-flex rounded-lg p-2.5 ${card.color}`}>
                <Icon size={22} />
              </div>

              <p className="mt-3 text-xs text-slate-500">
                {card.title}
              </p>

              <p className="mt-1 text-2xl font-bold">
                {card.value}
              </p>

            </div>
          );
        })}

      </div>

      <div className="rounded-xl border bg-white p-5">

        <div className="flex items-center justify-between">

          <span className="text-sm font-medium">
            Tỷ lệ điểm danh
          </span>

          <span className="font-bold text-green-600">
            {rate.toFixed(1)}%
          </span>

        </div>

        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">

          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{
              width: `${rate}%`
            }}
          />

        </div>

      </div>

    </div>
  );
}
