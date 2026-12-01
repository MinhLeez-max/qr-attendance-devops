
import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import { Link } from "react-router-dom";

import {
  BookOpen,
  Search,
  Plus,
  Eye,
  Pencil
} from "lucide-react";

import { getClasses } from "../../api/class.api";

import { useAuth } from "../../hooks/useAuth";

import type {
  Classroom
} from "../../types/class";

import Pagination from "../../components/Pagination";
import DataState from "../../components/DataState";

import ClassFormModal from "../../components/classes/ClassFormModal";

import { getErrorMessage } from "../../utils/error";

export default function ClassesPage() {
  const { user } = useAuth();

  const isAdmin = user?.role === "ADMIN";

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] =
    useState(false);

  const [selectedClass, setSelectedClass] =
    useState<Classroom | null>(null);

  const query = useQuery({
    queryKey: ["classes", user?.id, page, search],

    queryFn: () =>
      getClasses({
        page,
        limit: 10,
        search: search || undefined
      })
  });

  const classes = query.data?.items ?? [];

  function openCreateModal() {
    setSelectedClass(null);
    setModalOpen(true);
  }

  function openEditModal(classroom: Classroom) {
    setSelectedClass(classroom);
    setModalOpen(true);
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold">
            {isAdmin
              ? "Quản lý lớp học"
              : "Lớp học của tôi"}
          </h1>

          <p className="text-slate-500 mt-1">
            Danh sách lớp học
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg"
          >
            <Plus size={20} />
            Tạo lớp học
          </button>
        )}

      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">

        <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
          <BookOpen size={26} />
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Số lớp phù hợp bộ lọc
          </p>

          <p className="text-3xl font-bold">
            {query.data?.pagination.total ?? "—"}
          </p>
        </div>

      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

        <div className="p-4">

          <div className="relative max-w-md">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              placeholder="Tìm kiếm lớp học..."
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="w-full border rounded-lg py-2.5 pl-10 pr-3"
            />

          </div>

        </div>

        {query.isPending ? (
          <DataState type="loading" />

        ) : query.isError ? (
          <DataState
            type="error"
            message={getErrorMessage(query.error)}
            onRetry={() => query.refetch()}
          />

        ) : classes.length === 0 ? (
          <DataState type="empty" />

        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Mã lớp</th>
                  <th className="p-4">Tên lớp</th>
                  <th className="p-4">Giảng viên</th>
                  <th className="p-4">Sĩ số</th>
                  <th className="p-4">Thao tác</th>
                </tr>
              </thead>

              <tbody>

                {classes.map((classroom) => (
                  <tr
                    key={classroom.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >

                    <td className="p-4 font-semibold text-blue-600">
                      {classroom.classCode}
                    </td>

                    <td className="p-4">
                      {classroom.className}
                    </td>

                    <td className="p-4">
                      {classroom.lecturer?.fullName ?? "—"}
                    </td>

                    <td className="p-4">
                      {classroom._count?.enrollments ?? "—"}
                    </td>

                    <td className="p-4">

                      <div className="flex items-center gap-2">

                        <Link
                          to={`/classes/${classroom.id}`}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600"
                          aria-label="Xem lớp học"
                        >
                          <Eye size={18} />
                        </Link>

                        {isAdmin && (
                          <button
                            onClick={() =>
                              openEditModal(classroom)
                            }
                            className="p-2 rounded-lg bg-slate-100 text-slate-600"
                            aria-label="Chỉnh sửa lớp"
                          >
                            <Pencil size={18} />
                          </button>
                        )}

                      </div>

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
        <ClassFormModal
          classroom={selectedClass}
          onClose={() => setModalOpen(false)}
        />
      )}

    </div>
  );
}
