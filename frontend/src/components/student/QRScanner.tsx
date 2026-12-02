
import {
  useEffect,
  useId,
  useRef,
  useState
} from "react";

import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats
} from "html5-qrcode";

import {
  Camera,
  CameraOff,
  ImagePlus
} from "lucide-react";

interface Props {
  onScan: (value: string) => void;
  disabled?: boolean;
}

export default function QRScanner({
  onScan,
  disabled = false
}: Props) {
  const uniqueId = useId();

  const readerId =
    `qr-reader-${uniqueId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const scannerRef =
    useRef<Html5Qrcode | null>(null);

  const operationRef =
    useRef<Promise<void>>(Promise.resolve());

  const mountedRef = useRef(false);
  const lockedRef = useRef(false);
  const detectedRef = useRef(false);

  const onScanRef = useRef(onScan);

  const [running, setRunning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      operationRef.current =
        operationRef.current.then(async () => {
          const scanner = scannerRef.current;

          if (!scanner) return;

          try {
            if (scanner.isScanning) {
              await scanner.stop();
            }

            scanner.clear();
          } catch {
            // Reader may already be removed.
          } finally {
            scannerRef.current = null;
          }
        });
    };
  }, []);

  function enqueue(task: () => Promise<void>) {
    const operation =
      operationRef.current.then(task, task);

    operationRef.current =
      operation.catch(() => undefined);

    return operation;
  }

function getScanner() {
  if (!scannerRef.current) {
    scannerRef.current = new Html5Qrcode(
      readerId,
      {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE
        ],
        verbose: false
      }
    );
  }

  return scannerRef.current;
}

  async function stopInternal() {
    const scanner = scannerRef.current;

    if (scanner?.isScanning) {
      await scanner.stop();
    }

    scanner?.clear();

    if (mountedRef.current) {
      setRunning(false);
    }
  }

 
async function startCamera() {
  if (disabled || lockedRef.current) return;

  if (
    !window.isSecureContext ||
    !navigator.mediaDevices?.getUserMedia
  ) {
    setError(
      "Camera yêu cầu HTTPS hoặc localhost. " +
      "Bạn có thể sử dụng chức năng quét từ ảnh."
    );

    return;
  }

  lockedRef.current = true;
  detectedRef.current = false;

  setBusy(true);
  setError("");

  try {
    await enqueue(async () => {
      if (!mountedRef.current) return;

      const scanner = getScanner();

      if (scanner.isScanning) return;

      scanner.clear();

      await scanner.start(
        {
          facingMode: "environment"
        },

        {
          fps: 15,

          qrbox: (
            viewfinderWidth,
            viewfinderHeight
          ) => {
            const size = Math.floor(
              Math.min(
                viewfinderWidth,
                viewfinderHeight
              ) * 0.8
            );

            return {
              width: size,
              height: size
            };
          },

          disableFlip: false,

          videoConstraints: {
            facingMode: {
              ideal: "environment"
            },
            width: {
              ideal: 1280
            },
            height: {
              ideal: 720
            }
          }
        },

        (decodedText) => {
          if (
            detectedRef.current ||
            !mountedRef.current
          ) {
            return;
          }

          detectedRef.current = true;

          console.info("QR detected successfully");

          void enqueue(async () => {
            try {
              await stopInternal();
            } finally {
              if (mountedRef.current) {
                onScanRef.current(decodedText);
              }
            }
          }).catch(() => {
            if (mountedRef.current) {
              setError("Không thể dừng camera");
            }
          });
        },

        () => {
          // Bỏ qua khung hình chưa nhận diện được QR.
        }
      );

      if (mountedRef.current) {
        setRunning(true);
      }
    });
  } catch (err) {
    console.error("Camera error:", err);

    if (mountedRef.current) {
      setError(
        "Không thể mở camera. " +
        "Hãy kiểm tra quyền truy cập camera."
      );
    }
  } finally {
    lockedRef.current = false;

    if (mountedRef.current) {
      setBusy(false);
    }
  }
}


  async function stopCamera() {
    if (lockedRef.current) return;

    lockedRef.current = true;
    setBusy(true);

    try {
      await enqueue(stopInternal);
    } catch {
      if (mountedRef.current) {
        setError("Không thể dừng camera");
      }
    } finally {
      lockedRef.current = false;

      if (mountedRef.current) {
        setBusy(false);
      }
    }
  }

  async function scanImage(file: File) {
    if (disabled || lockedRef.current) return;

    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn một file ảnh");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Ảnh không được vượt quá 10 MB");
      return;
    }

    lockedRef.current = true;

    setBusy(true);
    setError("");

    try {
      await enqueue(async () => {
        if (!mountedRef.current) return;

        await stopInternal();

        const scanner = getScanner();

        const decodedText =
          await scanner.scanFile(file, true);

        scanner.clear();

        if (mountedRef.current) {
          onScanRef.current(decodedText);
        }
      });
    } catch {
      if (mountedRef.current) {
        setError(
          "Không tìm thấy mã QR hợp lệ trong ảnh"
        );
      }
    } finally {
      lockedRef.current = false;

      if (mountedRef.current) {
        setBusy(false);
      }
    }
  }

  return (
    <div className="space-y-4">

      <div className="overflow-hidden rounded-xl border bg-slate-50">

        <div
          id={readerId}
          className="mx-auto w-full max-w-md"
        />

        {!running && !busy && (
          <div className="p-12 text-center">

            <Camera
              size={48}
              className="mx-auto text-slate-400"
            />

            <p className="mt-3 text-sm text-slate-500">
              Bật camera hoặc chọn ảnh chứa mã QR
            </p>

          </div>
        )}

      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {running ? (
        <button
          onClick={() => void stopCamera()}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-white disabled:opacity-50"
        >
          <CameraOff size={20} />
          Tắt camera
        </button>
      ) : (
        <button
          onClick={() => void startCamera()}
          disabled={busy || disabled}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-white disabled:opacity-50"
        >
          <Camera size={20} />

          {busy ? "Đang xử lý..." : "Bật camera"}
        </button>
      )}

      <label
        className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border bg-white px-4 py-3 ${
          busy || disabled
            ? "pointer-events-none opacity-50"
            : ""
        }`}
      >
        <ImagePlus size={20} />

        Quét từ ảnh

        <input
          type="file"
          accept="image/*"
          disabled={busy || disabled}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];

            event.target.value = "";

            if (file) {
              void scanImage(file);
            }
          }}
        />
      </label>

    </div>
  );
}
