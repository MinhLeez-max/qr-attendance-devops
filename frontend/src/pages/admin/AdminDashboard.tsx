
import { useQuery } from "@tanstack/react-query";

import {
  Users,
  GraduationCap,
  BookOpen,
  ShieldCheck
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

import { Link } from "react-router-dom";

import { getUsers } from "../../api/user.api";

import { getClasses } from "../../api/class.api";

import DataState from "../../components/DataState";

async function getDashboardData() {
  const [
    admins,
    lecturers,
    students,
    classes
  ] = await Promise.all([
    getUsers({
      role: "ADMIN",
      page: 1,
      limit: 1
    }),

    getUsers({
      role: "LECTURER",
      page: 1,
      limit: 1
    }),

    getUsers({
      role: "STUDENT",
      page: 1,
      limit: 1
    }),

    getClasses({
      page: 1,
      limit: 5
    })
  ]);

  return {
    admins: admins.pagination.total,
    lecturers: lecturers.pagination.total,
    students: students.pagination.total,
    classes: classes.pagination.total,
    recentClasses: classes.items
  };
}

export default function AdminDashboard() {
  const query = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: getDashboardData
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
      title: "Quản trị viên",
      value: data.admins,
      icon: ShieldCheck,
      color: "bg-purple-100 text-purple-600"
    },
    {
      title: "Giảng viên",
      value: data.lecturers,
      icon: Users,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Sinh viên",
      value: data.students,
      icon: GraduationCap,
      color: "bg-green-100 text-green-600"
    },
    {
      title: "Lớp học",
      value: data.classes,
      icon: BookOpen,
      color: "bg-orange-100 text-orange-600"
    }
  ];

  const chartData = [
    {
      name: "Quản trị viên",
      value: data.admins,
      color: "#9333ea"
    },
    {
      name: "Giảng viên",
      value: data.lecturers,
      color: "#2563eb"
    },
    {
      name: "Sinh viên",
      value: data.students,
      color: "#16a34a"
    }
  ];

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold">
          Tổng quan hệ thống
        </h1>

        <p className="text-slate-500 mt-1">
          Thống kê dữ liệu QR Attendance
        </p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white border border-slate-200 rounded-xl p-5"
            >

              <div className={`inline-flex p-3 rounded-xl ${card.color}`}>
                <Icon size={24} />
              </div>

              <p className="text-slate-500 mt-4 text-sm">
                {card.title}
              </p>

              <p className="text-3xl font-bold mt-2">
                {card.value}
              </p>

            </div>
          );
        })}

      </div>

      <div className="grid xl:grid-cols-2 gap-5">

        <div className="bg-white border rounded-xl p-5 min-w-0">

          <h2 className="font-semibold">
            Phân bố tài khoản
          </h2>

          <div className="h-72 mt-4">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={90}
                >

                  {chartData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}

                </Pie>

                <Tooltip />
                <Legend />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </div>

        <div className="bg-white border rounded-xl p-5">

          <div className="flex items-center justify-between">

            <h2 className="font-semibold">
              Danh sách lớp học
            </h2>

            <Link
              to="/classes"
              className="text-sm text-blue-600"
            >
              Xem tất cả
            </Link>

          </div>

          <div className="mt-4 divide-y divide-slate-100">

            {data.recentClasses.map((classroom) => (
              <Link
                key={classroom.id}
                to={`/classes/${classroom.id}`}
                className="flex items-center gap-3 py-4"
              >

                <div className="bg-blue-50 text-blue-600 rounded-lg p-3">
                  <BookOpen size={20} />
                </div>

                <div>
                  <p className="font-medium">
                    {classroom.classCode}
                  </p>

                  <p className="text-sm text-slate-500">
                    {classroom.className}
                  </p>
                </div>

              </Link>
            ))}

          </div>

        </div>

      </div>

    </div>
  );
}
