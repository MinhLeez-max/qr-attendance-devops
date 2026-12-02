
import { useEffect, useState } from "react";

import { useQuery } from "@tanstack/react-query";

import {
  QrCode,
  RefreshCw,
  LoaderCircle,
  AlertCircle
} from "lucide-react";

import {
  generateSessionQR
} from "../../api/attendance.api";

import { formatCountdown } from "../../utils/date";

import { getErrorMessage } from "../../utils/error";

interface Props {
  sessionId: number;
}

export default function QRDisplay({
  sessionId
}: Props) {
const [now, setNow] = useState(() => Date.now());

  const query = useQuery({
    queryKey: ["session-qr", sessionId],

    queryFn: () =>
      generateSessionQR(sessionId),

    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false
  });

  const { data, refetch, isFetching, isError } =
    query;

  const expiresAt = data
    ? new Date(data.expiresAt).getTime()
    : 0;

  const validExpiry =
    Number.isFinite(expiresAt) && expiresAt > 0;

  const remaining = validExpiry
    ? Math.max(
        0,
        Math.ceil((expiresAt - now) / 1000)
      )
    : 0;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (
      data &&
      validExpiry &&
      remaining === 0 &&
      !isFetching &&
      !isError
    ) {
      void refetch();
    }
  }, [
    data,
    validExpiry,
    remaining,
    isFetching,
    isError,
    refetch
  ]);

  const progress = data
    ? Math.min(
        100,
        Math.max(
          0,
          (remaining / Math.max(data.expiresIn, 1)) * 100
        )
      )
    : 0;

  const timerColor =
    remaining <= 10
      ? "text-red-600"
      : remaining <= 20
        ? "text-orange-500"
        : "text-green-600";

  return (
    <div className="rounded-xl border bg-white p-6">

      <div className="flex items-center justify-center gap-2">

        <QrCode
          size={22}
          className="text-blue-600"
        />

        <h2 className="font-semibold">
          Mã QR điểm danh
        </h2>

      </div>

      <div className="mx-auto mt-6 flex aspect-square w-full max-w-[300px] items-center justify-center rounded-xl border bg-white p-3">

        {isFetching ? (
          <div className="text-center">

            <LoaderCircle
              size={40}
              className="mx-auto animate-spin text-blue-600"
            />

            <p className="mt-3 text-sm text-slate-500">
              Đang tạo mã QR...
            </p>

          </div>

        ) : isError ? (
          <div className="text-center">

            <AlertCircle
              size={40}
              className="mx-auto text-red-500"
            />

            <p className="mt-3 text-sm text-red-500">
              {getErrorMessage(query.error)}
            </p>

          </div>

        ) : data && remaining > 0 ? (
          <img
            src={data.qrImage}
            alt="Mã QR điểm danh"
            className="h-full w-full object-contain"
          />

        ) : (
          <p className="text-sm text-slate-500">
            Mã QR đã hết hạn hoặc không hợp lệ
          </p>
        )}

      </div>

      <div className="mt-6 text-center">

        <p
          className={`font-mono text-4xl font-bold ${timerColor}`}
        >
          {formatCountdown(remaining)}
        </p>

        <p className="mt-2 text-sm text-slate-500">
          Thời gian hiệu lực còn lại
        </p>

      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">

        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            remaining <= 10
              ? "bg-red-500"
              : remaining <= 20
                ? "bg-orange-500"
                : "bg-green-500"
          }`}
          style={{
            width: `${progress}%`
          }}
        />

      </div>

      <button
        disabled={isFetching}
        onClick={() => void refetch()}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-white disabled:opacity-50"
      >

        <RefreshCw
          size={18}
          className={isFetching ? "animate-spin" : ""}
        />

        Làm mới mã QR

      </button>

      <p className="mt-4 text-center text-xs text-slate-500">
        Mã QR tự động được làm mới khi hết hạn.
        Sinh viên sử dụng mã còn hiệu lực để điểm danh.
      </p>

    </div>
  );
}
