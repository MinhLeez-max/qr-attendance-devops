
import { useState } from "react";
import type { FormEvent } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient
} from "@tanstack/react-query";

import { useNavigate } from "react-router-dom";

import { X, LoaderCircle } from "lucide-react";

import toast from "react-hot-toast";

import { getClasses } from "../../api/class.api";
import { createSession } from "../../api/attendance.api";
import { getErrorMessage } from "../../utils/error";

interface Props {
  onClose: () => void;
  defaultClassId?: number;
}

export default function CreateSessionModal({
  onClose,
  defaultClassId
}: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [classId, setClassId] =
    useState(defaultClassId ?? 0);

  const [title, setTitle] = useState("");

  const classesQuery = useQuery({
    queryKey: ["session-class-options"],
    queryFn: () =>
      getClasses({
        page: 1,
        limit: 100
      })
  });

  const mutation = useMutation({
    mutationFn: createSession,

    onSuccess: async (session) => {
      await queryClient.invalidateQueries({
        queryKey: ["sessions"]
      });

      await queryClient.invalidateQueries({
        queryKey: ["lecturer-dashboard"]
      });

      toast.success("Tạo buổi điểm danh thành công");

      onClose();

      navigate(`/sessions/${session.id}`);
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    }
  });

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!classId || !title.trim()) {
      toast.error("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    mutation.mutate({
      classId,
      title: title.trim()
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-modal-title"
        className="w-full max-w-lg rounded-xl bg-white shadow-xl"
      >

        <div className="flex items-center justify-between border-b p-5">

          <h2
            id="session-modal-title"
            className="text-lg font-bold"
          >
            Tạo buổi điểm danh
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
          className="space-y-5 p-5"
        >

          <div>

            <label className="mb-2 block text-sm font-medium">
              Lớp học
            </label>

            <select
              required
              value={classId || ""}
              onChange={(event) =>
                setClassId(Number(event.target.value))
              }
              className="w-full rounded-lg border p-3"
            >

              <option value="">Chọn lớp học</option>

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

            {classesQuery.isPending && (
              <p className="mt-2 text-sm text-slate-500">
                Đang tải lớp học...
              </p>
            )}

            {classesQuery.isError && (
              <p className="mt-2 text-sm text-red-500">
                Không thể tải lớp học
              </p>
            )}

          </div>

          <div>

            <label className="mb-2 block text-sm font-medium">
              Tiêu đề buổi điểm danh
            </label>

            <input
              required
              value={title}
              maxLength={150}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="VD: DevOps - Buổi 1"
              className="w-full rounded-lg border p-3"
            />

          </div>

          <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
            Buổi điểm danh sẽ được mở ngay sau khi tạo.
            Mã QR được tạo tại trang chi tiết.
          </div>

          <div className="flex justify-end gap-3">

            <button
              type="button"
              disabled={mutation.isPending}
              onClick={onClose}
              className="rounded-lg border px-4 py-2.5"
            >
              Hủy
            </button>

            <button
              type="submit"
              disabled={
                mutation.isPending ||
                classesQuery.isPending ||
                classesQuery.isError
              }
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-white disabled:opacity-50"
            >

              {mutation.isPending && (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              )}

              Bắt đầu điểm danh

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}
