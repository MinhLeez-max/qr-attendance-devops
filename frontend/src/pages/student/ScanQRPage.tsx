
import { useRef, useState } from "react";

import {
  useMutation,
  useQueryClient
} from "@tanstack/react-query";

import { Link } from "react-router-dom";

import {
  QrCode,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  History
} from "lucide-react";

import toast from "react-hot-toast";

import QRScanner from "../../components/student/QRScanner";

import { checkIn } from "../../api/attendance.api";

import { extractQRToken } from "../../utils/qr";

import { getErrorMessage } from "../../utils/error";

import { formatDateTime } from "../../utils/date";

import { useAuth } from "../../hooks/useAuth";

export default function ScanQRPage() {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  const submittingRef = useRef(false);

  const [manualToken, setManualToken] =
    useState("");

  const [error, setError] = useState("");

  const [scannerKey, setScannerKey] =
    useState(0);

  const mutation = useMutation({
    mutationFn: checkIn,

    retry: false,

    onSuccess: () => {
      setError("");
      setManualToken("");

      void queryClient.invalidateQueries({
        queryKey: ["attendance-history"]
      });

      void queryClient.invalidateQueries({
        queryKey: ["student-dashboard"]
      });

      toast.success("Điểm danh thành công");
    },

    onError: (err) => {
      setError(getErrorMessage(err));
    },

    onSettled: () => {
      submittingRef.current = false;
    }
  });

  function handleScan(rawValue: string) {
    if (
      submittingRef.current ||
      mutation.isSuccess
    ) {
      return;
    }

    setError("");

    try {
      const token = extractQRToken(rawValue);

      submittingRef.current = true;

      mutation.mutate({ token });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Mã QR không hợp lệ"
      );
    }
  }

  function resetScanner() {
    mutation.reset();

    submittingRef.current = false;

    setError("");
    setManualToken("");

    setScannerKey((value) => value + 1);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">

      <div>

        <h1 className="flex items-center gap-3 text-2xl font-bold">
          <QrCode
            size={28}
            className="text-blue-600"
          />

          Quét mã QR điểm danh
        </h1>

        <p className="mt-2 text-slate-500">
          Quét mã QR do giảng viên cung cấp
          để xác nhận có mặt.
        </p>

      </div>

      <div className="rounded-xl border bg-white p-5">

        <p className="text-sm text-slate-500">
          Sinh viên
        </p>

        <p className="mt-1 font-semibold">
          {user?.fullName}
        </p>

        <p className="text-sm text-slate-500">
          {user?.studentCode}
        </p>

      </div>

      {mutation.isSuccess ? (
        <div className="rounded-xl border bg-white p-8 text-center">

          <CheckCircle
            size={72}
            className="mx-auto text-green-500"
          />

          <h2 className="mt-5 text-2xl font-bold text-green-600">
            Điểm danh thành công!
          </h2>

          <p className="mt-2 text-slate-500">
            Hệ thống đã ghi nhận điểm danh của bạn.
          </p>

          <div className="mt-6 space-y-4 rounded-xl bg-slate-50 p-5 text-left">

            <div>
              <p className="text-sm text-slate-500">
                Sinh viên
              </p>

              <p className="font-medium">
                {user?.fullName}
              </p>
            </div>

            {mutation.data?.session && (
              <div>
                <p className="text-sm text-slate-500">
                  Buổi điểm danh
                </p>

                <p className="font-medium">
                  {mutation.data.session.title}
                </p>
              </div>
            )}

            {mutation.data?.checkedAt && (
              <div>
                <p className="text-sm text-slate-500">
                  Thời gian
                </p>

                <p className="font-medium">
                  {formatDateTime(
                    mutation.data.checkedAt
                  )}
                </p>
              </div>
            )}

            <div>
              <p className="text-sm text-slate-500">
                Trạng thái
              </p>

              <p className="font-semibold text-green-600">
                Có mặt
              </p>
            </div>

          </div>

          <Link
            to="/history"
            className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-white"
          >
            <History size={20} />
            Xem lịch sử điểm danh
          </Link>

          <button
            onClick={resetScanner}
            className="mt-3 w-full rounded-lg border px-4 py-3"
          >
            Quét mã khác
          </button>

        </div>
      ) : (
        <div className="space-y-5 rounded-xl border bg-white p-5">

          {!mutation.isPending && (
            <QRScanner
              key={scannerKey}
              onScan={handleScan}
            />
          )}

          {mutation.isPending && (
            <div className="p-8 text-center">

              <LoaderCircle
                size={42}
                className="mx-auto animate-spin text-blue-600"
              />

              <p className="mt-3">
                Đang xác thực điểm danh...
              </p>

            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-red-600"
            >
              <AlertCircle
                size={20}
                className="shrink-0"
              />

              <p className="text-sm">{error}</p>
            </div>
          )}

          {import.meta.env.DEV &&
            !mutation.isPending && (
              <details className="rounded-lg border p-4">

                <summary className="cursor-pointer text-sm font-medium">
                  Nhập token thủ công (Development)
                </summary>

                <textarea
                  value={manualToken}
                  onChange={(event) =>
                    setManualToken(event.target.value)
                  }
                  maxLength={8192}
                  rows={4}
                  placeholder="Dán QR token..."
                  className="mt-4 w-full rounded-lg border p-3 text-sm"
                />

                <button
                  disabled={!manualToken.trim()}
                  onClick={() => handleScan(manualToken)}
                  className="mt-3 w-full rounded-lg bg-slate-800 px-4 py-3 text-white disabled:opacity-50"
                >
                  Xác nhận điểm danh
                </button>

              </details>
            )}

        </div>
      )}

      <div className="rounded-xl bg-blue-50 p-5 text-sm text-blue-700">

        <p className="font-semibold">
          Hướng dẫn điểm danh
        </p>

        <p className="mt-2">
          1. Đăng nhập đúng tài khoản sinh viên.
        </p>

        <p className="mt-1">
          2. Quét mã QR đang được giảng viên hiển thị.
        </p>

        <p className="mt-1">
          3. Chờ hệ thống xác nhận kết quả.
        </p>

        <p className="mt-1">
          4. Kiểm tra lại lịch sử điểm danh.
        </p>

      </div>

    </div>
  );
}
