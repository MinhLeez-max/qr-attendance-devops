
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import QRScanner from "../../components/student/QRScanner";

const scanner = vi.hoisted(() => ({
  isScanning: false,
  start: vi.fn(),
  stop: vi.fn(),
  clear: vi.fn(),
  scanFile: vi.fn(),
}));

vi.mock("html5-qrcode", () => ({
  Html5Qrcode: class {
    get isScanning() {
      return scanner.isScanning;
    }

    start = scanner.start;
    stop = scanner.stop;
    clear = scanner.clear;
    scanFile = scanner.scanFile;
  },

  Html5QrcodeSupportedFormats: {
    QR_CODE: 0,
  },
}));

const token = "mock-decoded-qr-token";

function renderScanner(disabled = false) {
  const onScan = vi.fn();

  const result = render(
    <QRScanner
      onScan={onScan}
      disabled={disabled}
    />,
  );

  return {
    ...result,
    onScan,
  };
}

function getFileInput(container: HTMLElement) {
  return container.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement;
}

function createImage() {
  return new File(
    ["mock-image"],
    "qr.png",
    { type: "image/png" },
  );
}

function uploadFile(
  container: HTMLElement,
  file: File,
) {
  fireEvent.change(getFileInput(container), {
    target: {
      files: [file],
    },
  });
}

describe("QRScanner", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    scanner.isScanning = false;

    scanner.start.mockImplementation(async () => {
      scanner.isScanning = true;
    });

    scanner.stop.mockImplementation(async () => {
      scanner.isScanning = false;
    });

    scanner.scanFile.mockResolvedValue(token);

    vi.stubGlobal("isSecureContext", true);

    vi.stubGlobal(
      "navigator",
      Object.create(window.navigator, {
        mediaDevices: {
          configurable: true,
          value: {
            getUserMedia: vi.fn(),
          },
        },
      }),
    );

    vi.spyOn(console, "error")
      .mockImplementation(() => {});

    vi.spyOn(console, "info")
      .mockImplementation(() => {});
  });

  afterEach(async () => {
    cleanup();

    await act(async () => {
      await Promise.resolve();
    });

    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // Test 1
  it("should render the scanner controls", () => {
    const { container } = renderScanner();

    expect(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    ).toBeEnabled();

    expect(
      screen.getByText(
        "Bật camera hoặc chọn ảnh chứa mã QR",
      ),
    ).toBeInTheDocument();

    expect(getFileInput(container))
      .toHaveAttribute("accept", "image/*");
  });

  // Test 2
  it("should disable controls when disabled", () => {
    const { container } = renderScanner(true);

    expect(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    ).toBeDisabled();

    expect(getFileInput(container))
      .toBeDisabled();
  });

  // Test 3
  it("should reject camera usage in an insecure context", async () => {
    const user = userEvent.setup();

    vi.stubGlobal("isSecureContext", false);

    renderScanner();

    await user.click(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    );

    expect(screen.getByRole("alert"))
      .toHaveTextContent(
        "Camera yêu cầu HTTPS hoặc localhost",
      );

    expect(scanner.start).not.toHaveBeenCalled();
  });

  // Test 4
  it("should start the camera successfully", async () => {
    const user = userEvent.setup();

    renderScanner();

    await user.click(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    );

    expect(
      await screen.findByRole("button", {
        name: "Tắt camera",
      }),
    ).toBeEnabled();

    expect(scanner.start).toHaveBeenCalledWith(
      {
        facingMode: "environment",
      },
      expect.objectContaining({
        fps: 15,
        disableFlip: false,
      }),
      expect.any(Function),
      expect.any(Function),
    );
  });

  // Test 5
  it("should calculate a responsive QR scanning box", async () => {
    const user = userEvent.setup();

    renderScanner();

    await user.click(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    );

    await screen.findByRole("button", {
      name: "Tắt camera",
    });

    const config = scanner.start.mock.calls[0][1];

    expect(config.qrbox(640, 480)).toEqual({
      width: 384,
      height: 384,
    });

    expect(config.qrbox(300, 500)).toEqual({
      width: 240,
      height: 240,
    });
  });

  // Test 6
  it("should stop the camera", async () => {
    const user = userEvent.setup();

    renderScanner();

    await user.click(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    );

    await user.click(
      await screen.findByRole("button", {
        name: "Tắt camera",
      }),
    );

    expect(
      await screen.findByRole("button", {
        name: "Bật camera",
      }),
    ).toBeEnabled();

    expect(scanner.stop).toHaveBeenCalledTimes(1);
  });

  // Test 7
  it("should handle camera permission errors", async () => {
    const user = userEvent.setup();

    scanner.start.mockRejectedValue(
      new Error("Permission denied"),
    );

    renderScanner();

    await user.click(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    );

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Không thể mở camera");

    expect(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    ).toBeEnabled();
  });

  // Test 8
  it("should handle camera stop errors", async () => {
    const user = userEvent.setup();

    renderScanner();

    await user.click(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    );

    const stopButton = await screen.findByRole(
      "button",
      { name: "Tắt camera" },
    );

    scanner.stop.mockRejectedValueOnce(
      new Error("Stop failed"),
    );

    await user.click(stopButton);

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Không thể dừng camera");
  });

  // Test 9
  it("should decode a camera QR and notify the parent", async () => {
    const user = userEvent.setup();

    const { onScan } = renderScanner();

    await user.click(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    );

    await screen.findByRole("button", {
      name: "Tắt camera",
    });

    const onDecoded = scanner.start.mock.calls[0][2];

    await act(async () => {
      onDecoded(token);
    });

    await waitFor(() => {
      expect(onScan).toHaveBeenCalledWith(token);
    });

    expect(scanner.stop).toHaveBeenCalledTimes(1);
  });

  // Test 10
  it("should ignore duplicate camera detections", async () => {
    const user = userEvent.setup();

    const { onScan } = renderScanner();

    await user.click(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    );

    await screen.findByRole("button", {
      name: "Tắt camera",
    });

    const onDecoded = scanner.start.mock.calls[0][2];

    await act(async () => {
      onDecoded(token);
      onDecoded(token);
      onDecoded(token);
    });

    await waitFor(() => {
      expect(onScan).toHaveBeenCalledTimes(1);
    });
  });

  // Test 11
  it("should scan a valid image file", async () => {
    const { container, onScan } = renderScanner();

    const file = createImage();

    uploadFile(container, file);

    await waitFor(() => {
      expect(onScan).toHaveBeenCalledWith(token);
    });

    expect(scanner.scanFile).toHaveBeenCalledWith(
      file,
      true,
    );
  });

  // Test 12
  it("should reject non-image files", () => {
    const { container } = renderScanner();

    const file = new File(
      ["invalid"],
      "test.txt",
      { type: "text/plain" },
    );

    uploadFile(container, file);

    expect(screen.getByRole("alert"))
      .toHaveTextContent(
        "Vui lòng chọn một file ảnh",
      );

    expect(scanner.scanFile).not.toHaveBeenCalled();
  });

  // Test 13
  it("should reject images larger than 10 MB", () => {
    const { container } = renderScanner();

    const file = createImage();

    Object.defineProperty(file, "size", {
      value: 10 * 1024 * 1024 + 1,
    });

    uploadFile(container, file);

    expect(screen.getByRole("alert"))
      .toHaveTextContent(
        "Ảnh không được vượt quá 10 MB",
      );

    expect(scanner.scanFile).not.toHaveBeenCalled();
  });

  // Test 14
  it("should handle images without valid QR codes", async () => {
    scanner.scanFile.mockRejectedValue(
      new Error("QR not found"),
    );

    const { container, onScan } = renderScanner();

    uploadFile(container, createImage());

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent(
      "Không tìm thấy mã QR hợp lệ trong ảnh",
    );

    expect(onScan).not.toHaveBeenCalled();
  });

  // Test 15
  it("should ignore empty file selections", () => {
    const { container } = renderScanner();

    fireEvent.change(getFileInput(container), {
      target: {
        files: [],
      },
    });

    expect(scanner.scanFile).not.toHaveBeenCalled();

    expect(screen.queryByRole("alert"))
      .not.toBeInTheDocument();
  });

  // Test 16
  it("should disable controls while scanning an image", async () => {
    let resolveScan!: (value: string) => void;

    scanner.scanFile.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveScan = resolve;
        }),
    );

    const { container, onScan } = renderScanner();

    uploadFile(container, createImage());

    expect(
      screen.getByRole("button", {
        name: "Đang xử lý...",
      }),
    ).toBeDisabled();

    expect(getFileInput(container))
      .toBeDisabled();

    await waitFor(() => {
      expect(scanner.scanFile).toHaveBeenCalled();
    });

    resolveScan(token);

    await waitFor(() => {
      expect(onScan).toHaveBeenCalledWith(token);
    });

    expect(
      await screen.findByRole("button", {
        name: "Bật camera",
      }),
    ).toBeEnabled();
  });

  // Test 17
  it("should release camera resources on unmount", async () => {
    const user = userEvent.setup();

    const { unmount } = renderScanner();

    await user.click(
      screen.getByRole("button", {
        name: "Bật camera",
      }),
    );

    await screen.findByRole("button", {
      name: "Tắt camera",
    });

    scanner.clear.mockClear();

    unmount();

    await waitFor(() => {
      expect(scanner.stop).toHaveBeenCalled();
      expect(scanner.clear).toHaveBeenCalled();
    });
  });

  // Test 18
  it("should use the latest onScan callback", async () => {
    const firstCallback = vi.fn();
    const secondCallback = vi.fn();

    const { container, rerender } = render(
      <QRScanner onScan={firstCallback} />,
    );

    rerender(
      <QRScanner onScan={secondCallback} />,
    );

    uploadFile(container, createImage());

    await waitFor(() => {
      expect(secondCallback)
        .toHaveBeenCalledWith(token);
    });

    expect(firstCallback).not.toHaveBeenCalled();
  });
});
