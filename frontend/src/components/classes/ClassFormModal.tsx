
import { useState } from "react";

import type { FormEvent } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient
} from "@tanstack/react-query";

import { X, LoaderCircle } from "lucide-react";

import toast from "react-hot-toast";

import { getLecturers } from "../../api/user.api";

import {
  createClass,
  updateClass
} from "../../api/class.api";

import type {
  Classroom
} from "../../types/class";

import { getErrorMessage } from "../../utils/error";

interface Props {
  classroom?: Classroom | null;
  onClose: () => void;
}

export default function ClassFormModal({
  classroom,
  onClose
}: Props) {
  const queryClient = useQueryClient();

  const [classCode, setClassCode] =
    useState(classroom?.classCode ?? "");

  const [className, setClassName] =
    useState(classroom?.className ?? "");

  const [lecturerId, setLecturerId] =
    useState(classroom?.lecturerId ?? 0);

  const lecturersQuery = useQuery({
    queryKey: ["lecturers"],
    queryFn: getLecturers
  });

  const mutation = useMutation({
    mutationFn: () => {
      const data = {
        classCode: classCode.trim(),
        className: className.trim(),
        lecturerId
      };

      return classroom
        ? updateClass(classroom.id, data)
        : createClass(data);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["classes"]
      });

      await queryClient.invalidateQueries({
        queryKey: ["class"]
      });

      toast.success(
        classroom
          ? "Cập nhật lớp thành công"
          : "Tạo lớp thành công"
      );

      onClose();
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    }
  });

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !classCode.trim() ||
      !className.trim() ||
      !lecturerId
    ) {
      toast.error("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    mutation.mutate();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="class-form-title"
        className="bg-white rounded-xl w-full max-w-lg shadow-xl"
      >

        <div className="flex justify-between items-center p-5 border-b">

          <h2
            id="class-form-title"
            className="text-lg font-bold"
          >
            {classroom
              ? "Chỉnh sửa lớp học"
              : "Tạo lớp học mới"}
          </h2>

          <button
            onClick={onClose}
            disabled={mutation.isPending}
            aria-label="Đóng"
          >
            <X size={22} />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-5"
        >

          <div>
            <label className="block text-sm font-medium mb-2">
              Mã lớp
            </label>

            <input
              required
              value={classCode}
              onChange={(event) =>
                setClassCode(event.target.value)
              }
              placeholder="VD: DEVOPS02"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Tên lớp học
            </label>

            <input
              required
              value={className}
              onChange={(event) =>
                setClassName(event.target.value)
              }
              placeholder="VD: DevOps Advanced"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Giảng viên phụ trách
            </label>

            <select
              required
              value={lecturerId || ""}
              onChange={(event) =>
                setLecturerId(Number(event.target.value))
              }
              className="w-full border rounded-lg p-3"
            >

              <option value="">
                Chọn giảng viên
              </option>

              {lecturersQuery.data?.map((lecturer) => (
                <option
                  key={lecturer.id}
                  value={lecturer.id}
                >
                  {lecturer.fullName}
                </option>
              ))}

            </select>

            {lecturersQuery.isPending && (
              <p className="text-sm text-slate-500 mt-2">
                Đang tải giảng viên...
              </p>
            )}

            {lecturersQuery.isError && (
              <p className="text-sm text-red-500 mt-2">
                Không thể tải danh sách giảng viên
              </p>
            )}

          </div>

          <div className="flex justify-end gap-3 pt-4">

            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="px-4 py-2.5 border rounded-lg"
            >
              Hủy
            </button>

            <button
              type="submit"
              disabled={
                mutation.isPending ||
                lecturersQuery.isPending ||
                lecturersQuery.isError
              }
              className="flex items-center gap-2 bg-blue-600 text-white rounded-lg px-5 py-2.5 disabled:opacity-50"
            >

              {mutation.isPending && (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              )}

              Lưu thông tin

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}
