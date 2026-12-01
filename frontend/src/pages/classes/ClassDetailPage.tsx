
import { useState } from "react";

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
  BookOpen,
  Users,
  UserPlus,
  Trash2
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getClassById,
  getClassStudents,
  addStudentToClass,
  removeStudentFromClass
} from "../../api/class.api";

import { getStudents } from "../../api/user.api";

import { useAuth } from "../../hooks/useAuth";

import DataState from "../../components/DataState";

import { getErrorMessage } from "../../utils/error";

export default function ClassDetailPage() {
  const { id } = useParams();
  const classId = Number(id);

  const { user } = useAuth();

  const canManage =
    user?.role === "ADMIN" ||
    user?.role === "LECTURER";

  const validId =
    Number.isSafeInteger(classId) && classId > 0;

  const queryClient = useQueryClient();

  const [studentId, setStudentId] = useState(0);

  const classQuery = useQuery({
    queryKey: ["class", user?.id, classId],
    queryFn: () => getClassById(classId),
    enabled: validId
  });

  const enrollmentQuery = useQuery({
    queryKey: ["class-students", user?.id, classId],
    queryFn: () => getClassStudents(classId),
    enabled: validId && canManage
  });

  const studentsQuery = useQuery({
    queryKey: ["students", user?.id],
    queryFn: getStudents,
    enabled: validId && canManage
  });

  const enrollments = enrollmentQuery.data ?? [];

  const availableStudents =
    (studentsQuery.data ?? []).filter(
      (student) =>
        !enrollments.some(
          (item) => item.studentId === student.id
        )
    );

  async function refreshData() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["class-students"]
      }),
      queryClient.invalidateQueries({
        queryKey: ["class"]
      }),
      queryClient.invalidateQueries({
        queryKey: ["classes"]
      })
    ]);
  }

  const addMutation = useMutation({
    mutationFn: (selectedId: number) =>
      addStudentToClass(classId, selectedId),

    onSuccess: async () => {
      await refreshData();
      setStudentId(0);
      toast.success("Thêm sinh viên thành công");
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    }
  });

  const removeMutation = useMutation({
    mutationFn: (selectedId: number) =>
      removeStudentFromClass(classId, selectedId),

    onSuccess: async () => {
      await refreshData();
      toast.success("Đã xóa sinh viên khỏi lớp");
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    }
  });

  function handleRemove(
    selectedId: number,
    fullName: string
  ) {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa ${fullName} khỏi lớp?`
    );

    if (confirmed) {
      removeMutation.mutate(selectedId);
    }
  }

  if (!validId) {
    return (
      <DataState
        type="error"
        message="ID lớp học không hợp lệ"
      />
    );
  }

  if (classQuery.isPending) {
    return <DataState type="loading" />;
  }

  if (classQuery.isError) {
    return (
      <DataState
        type="error"
        message={getErrorMessage(classQuery.error)}
        onRetry={() => classQuery.refetch()}
      />
    );
  }

  const classroom = classQuery.data;

  return (
    <div className="space-y-6">

      <Link
        to="/classes"
        className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Quay lại danh sách lớp
      </Link>

      <div className="bg-blue-600 text-white rounded-2xl p-6">

        <BookOpen size={32} />

        <p className="mt-4 text-blue-100">
          {classroom.classCode}
        </p>

        <h1 className="text-2xl font-bold mt-1">
          {classroom.className}
        </h1>

        <p className="mt-3 text-blue-100">
          Giảng viên: {classroom.lecturer?.fullName ?? "—"}
        </p>

      </div>

      <div className="grid sm:grid-cols-2 gap-4">

        <div className="bg-white border rounded-xl p-5">
          <Users className="text-blue-600" />

          <p className="text-slate-500 mt-3">
            Tổng sinh viên
          </p>

          <p className="text-3xl font-bold">
            {classroom._count?.enrollments ??
              enrollmentQuery.data?.length ??
              "—"}
          </p>
        </div>

        <div className="bg-white border rounded-xl p-5">

          <BookOpen className="text-green-600" />

          <p className="text-slate-500 mt-3">
            Buổi điểm danh
          </p>

          <p className="text-3xl font-bold">
            {classroom._count?.sessions ?? "—"}
          </p>

        </div>

      </div>

      {canManage && (
        <>

          <div className="bg-white border rounded-xl p-5">

            <h2 className="font-semibold flex items-center gap-2">
              <UserPlus size={20} />
              Thêm sinh viên vào lớp
            </h2>

            <div className="flex flex-col sm:flex-row gap-3 mt-4">

              <select
                value={studentId || ""}
                onChange={(event) =>
                  setStudentId(Number(event.target.value))
                }
                className="flex-1 border rounded-lg p-3"
              >

                <option value="">
                  Chọn sinh viên
                </option>

                {availableStudents.map((student) => (
                  <option
                    key={student.id}
                    value={student.id}
                  >
                    {student.studentCode} - {student.fullName}
                  </option>
                ))}

              </select>

              <button
                disabled={
                  !studentId ||
                  addMutation.isPending ||
                  enrollmentQuery.isPending ||
                  enrollmentQuery.isError
                }
                onClick={() =>
                  addMutation.mutate(studentId)
                }
                className="bg-blue-600 text-white rounded-lg px-5 py-3 disabled:opacity-50"
              >
                Thêm sinh viên
              </button>

            </div>

            {studentsQuery.isError && (
              <p className="text-red-500 text-sm mt-3">
                {getErrorMessage(studentsQuery.error)}
              </p>
            )}

            {studentsQuery.isSuccess &&
              enrollmentQuery.isSuccess &&
              availableStudents.length === 0 && (
                <p className="text-slate-500 text-sm mt-3">
                  Không còn sinh viên khả dụng để thêm.
                </p>
              )}

          </div>

          <div className="bg-white border rounded-xl overflow-hidden">

            <h2 className="font-semibold p-5">
              Danh sách sinh viên
            </h2>

            {enrollmentQuery.isPending ? (
              <DataState type="loading" />

            ) : enrollmentQuery.isError ? (
              <DataState
                type="error"
                message={getErrorMessage(
                  enrollmentQuery.error
                )}
                onRetry={() => enrollmentQuery.refetch()}
              />

            ) : enrollments.length === 0 ? (
              <DataState type="empty" />

            ) : (
              <div className="overflow-x-auto">

                <table className="w-full text-sm text-left">

                  <thead className="bg-slate-50">
                    <tr>
                      <th className="p-4">Mã SV</th>
                      <th className="p-4">Họ tên</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Thao tác</th>
                    </tr>
                  </thead>

                  <tbody>

                    {enrollments.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t border-slate-100"
                      >

                        <td className="p-4">
                          {item.student.studentCode ?? "—"}
                        </td>

                        <td className="p-4 font-medium">
                          {item.student.fullName}
                        </td>

                        <td className="p-4">
                          {item.student.email}
                        </td>

                        <td className="p-4">

                          <button
                            disabled={removeMutation.isPending}
                            onClick={() =>
                              handleRemove(
                                item.studentId,
                                item.student.fullName
                              )
                            }
                            className="p-2 bg-red-50 text-red-600 rounded-lg disabled:opacity-50"
                            aria-label="Xóa sinh viên khỏi lớp"
                          >
                            <Trash2 size={18} />
                          </button>

                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>
            )}

          </div>

        </>
      )}

    </div>
  );
}
