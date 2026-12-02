
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import {
  MemoryRouter,
  Routes,
  Route,
} from "react-router-dom";

import toast from "react-hot-toast";

import CreateSessionModal from "../../components/attendance/CreateSessionModal";

import { getClasses } from "../../api/class.api";
import { createSession } from "../../api/attendance.api";

import {
  mockClassroom,
  paginate,
} from "../mocks/classroom.fixtures";

vi.mock("../../api/class.api", () => ({
  getClasses: vi.fn(),
}));

vi.mock("../../api/attendance.api", () => ({
  createSession: vi.fn(),
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockSession = {
  id: 20,
  classId: 10,
  title: "DevOps - Buổi 1",
  status: "OPEN" as const,
  startTime: "2026-12-02T03:00:00.000Z",
  endTime: null,
  createdAt: "2026-12-02T03:00:00.000Z",
};

function renderModal(defaultClassId?: number) {
  const onClose = vi.fn();

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

  const invalidateSpy = vi.spyOn(
    queryClient,
    "invalidateQueries",
  );

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/sessions"]}>
        <Routes>
          <Route
            path="/sessions"
            element={
              <CreateSessionModal
                onClose={onClose}
                defaultClassId={defaultClassId}
              />
            }
          />

          <Route
            path="/sessions/:id"
            element={<div>Session Detail Screen</div>}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

  return {
    onClose,
    invalidateSpy,
  };
}

async function waitForClasses() {
  await screen.findByRole("option", {
    name: "DEVOPS01 - DevOps Fundamentals",
  });
}

describe("CreateSessionModal", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(getClasses).mockResolvedValue(
      paginate([mockClassroom]),
    );

    vi.mocked(createSession).mockResolvedValue(
      mockSession,
    );
  });

  // Test 1
  it("should render the modal and classroom options", async () => {
    renderModal();

    expect(
      screen.getByRole("dialog", {
        name: "Tạo buổi điểm danh",
      }),
    ).toBeInTheDocument();

    await waitForClasses();

    expect(getClasses).toHaveBeenCalledWith({
      page: 1,
      limit: 100,
    });

    expect(
      screen.getByPlaceholderText("VD: DevOps - Buổi 1"),
    ).toBeInTheDocument();
  });

  // Test 2
  it("should select the default classroom", async () => {
    renderModal(10);

    await waitForClasses();

    expect(screen.getByRole("combobox"))
      .toHaveValue("10");
  });

  // Test 3
  it("should call onClose from the cancel button", async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await waitForClasses();

    await user.click(
      screen.getByRole("button", {
        name: "Hủy",
      }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // Test 4
  it("should call onClose from the close button", async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await waitForClasses();

    await user.click(
      screen.getByRole("button", {
        name: "Đóng",
      }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // Test 5
  it("should reject incomplete form data", async () => {
    renderModal();

    await waitForClasses();

    const form = screen
      .getByRole("button", {
        name: "Bắt đầu điểm danh",
      })
      .closest("form");

    expect(form).not.toBeNull();

    fireEvent.submit(form!);

    expect(toast.error).toHaveBeenCalledWith(
      "Vui lòng nhập đầy đủ thông tin",
    );

    expect(createSession).not.toHaveBeenCalled();
  });

  // Test 6
  it("should create a session and navigate to its details", async () => {
    const user = userEvent.setup();

    const { onClose, invalidateSpy } =
      renderModal();

    await waitForClasses();

    await user.selectOptions(
      screen.getByRole("combobox"),
      "10",
    );

    await user.type(
      screen.getByPlaceholderText("VD: DevOps - Buổi 1"),
      "  DevOps - Buổi 1  ",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Bắt đầu điểm danh",
      }),
    );

    expect(
      await screen.findByText("Session Detail Screen"),
    ).toBeInTheDocument();

    expect(createSession).toHaveBeenCalledWith(
      {
        classId: 10,
        title: "DevOps - Buổi 1",
      },
      expect.anything(),
    );

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["sessions"],
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["lecturer-dashboard"],
    });

    expect(toast.success).toHaveBeenCalledWith(
      "Tạo buổi điểm danh thành công",
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // Test 7
  it("should handle classroom loading and loading errors", async () => {
    let rejectRequest!: (reason: Error) => void;

    vi.mocked(getClasses).mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectRequest = reject;
        }),
    );

    renderModal();

    expect(
      screen.getByText("Đang tải lớp học..."),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Bắt đầu điểm danh",
      }),
    ).toBeDisabled();

    await waitFor(() => {
      expect(getClasses).toHaveBeenCalled();
    });

    rejectRequest(new Error("Network error"));

    expect(
      await screen.findByText("Không thể tải lớp học"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Bắt đầu điểm danh",
      }),
    ).toBeDisabled();
  });

  // Test 8
  it("should handle mutation pending state and errors", async () => {
    const user = userEvent.setup();

    let rejectMutation!: (reason: Error) => void;

    vi.mocked(createSession).mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectMutation = reject;
        }),
    );

    const { onClose } = renderModal(10);

    await waitForClasses();

    await user.type(
      screen.getByPlaceholderText("VD: DevOps - Buổi 1"),
      "DevOps Session",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Bắt đầu điểm danh",
      }),
    );

    await waitFor(() => {
      expect(createSession).toHaveBeenCalled();
    });

    expect(
      screen.getByRole("button", {
        name: "Bắt đầu điểm danh",
      }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Hủy" }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Đóng" }),
    ).toBeDisabled();

    rejectMutation(new Error("Session creation failed"));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });

    expect(onClose).not.toHaveBeenCalled();

    expect(
      screen.getByRole("button", {
        name: "Bắt đầu điểm danh",
      }),
    ).toBeEnabled();
  });
});
