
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

import toast from "react-hot-toast";

import ClassFormModal from "../../components/classes/ClassFormModal";

import { getLecturers } from "../../api/user.api";

import {
  createClass,
  updateClass,
} from "../../api/class.api";

import { getErrorMessage } from "../../utils/error";

import {
  mockClassroom,
  mockLecturer,
} from "../mocks/classroom.fixtures";

import type { Classroom } from "../../types/class";

vi.mock("../../api/user.api", () => ({
  getLecturers: vi.fn(),
}));

vi.mock("../../api/class.api", () => ({
  createClass: vi.fn(),
  updateClass: vi.fn(),
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

function renderModal(classroom?: Classroom | null) {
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

  const result = render(
    <QueryClientProvider client={queryClient}>
      <ClassFormModal
        classroom={classroom}
        onClose={onClose}
      />
    </QueryClientProvider>,
  );

  return {
    ...result,
    onClose,
    invalidateSpy,
  };
}

async function waitForLecturers() {
  await screen.findByRole("option", {
    name: mockLecturer.fullName,
  });
}

function getCodeInput() {
  return screen.getByPlaceholderText(
    "VD: DEVOPS02",
  );
}

function getNameInput() {
  return screen.getByPlaceholderText(
    "VD: DevOps Advanced",
  );
}

function getSaveButton() {
  return screen.getByRole("button", {
    name: "Lưu thông tin",
  });
}

async function fillForm(
  user: ReturnType<typeof userEvent.setup>,
  code = "DEVOPS02",
  name = "DevOps Advanced",
) {
  await user.clear(getCodeInput());
  await user.type(getCodeInput(), code);

  await user.clear(getNameInput());
  await user.type(getNameInput(), name);

  await user.selectOptions(
    screen.getByRole("combobox"),
    String(mockLecturer.id),
  );
}

describe("ClassFormModal", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(getLecturers).mockResolvedValue([
      mockLecturer,
    ]);

    vi.mocked(createClass).mockResolvedValue(
      mockClassroom,
    );

    vi.mocked(updateClass).mockResolvedValue(
      mockClassroom,
    );
  });

  // Test 1
  it("should render the create classroom modal", async () => {
    renderModal();

    expect(
      screen.getByRole("dialog", {
        name: "Tạo lớp học mới",
      }),
    ).toBeInTheDocument();

    expect(getCodeInput()).toHaveValue("");
    expect(getNameInput()).toHaveValue("");

    await waitForLecturers();

    expect(screen.getByRole("combobox"))
      .toHaveValue("");

    expect(getSaveButton()).toBeEnabled();
  });

  // Test 2
  it("should populate existing classroom information", async () => {
    renderModal(mockClassroom);

    expect(
      screen.getByRole("dialog", {
        name: "Chỉnh sửa lớp học",
      }),
    ).toBeInTheDocument();

    await waitForLecturers();

    expect(getCodeInput()).toHaveValue(
      mockClassroom.classCode,
    );

    expect(getNameInput()).toHaveValue(
      mockClassroom.className,
    );

    expect(screen.getByRole("combobox"))
      .toHaveValue(
        String(mockClassroom.lecturerId),
      );
  });

  // Test 3
  it("should load and display lecturer options", async () => {
    renderModal();

    await waitForLecturers();

    expect(getLecturers).toHaveBeenCalled();

    expect(
      screen.getByRole("option", {
        name: "Chọn giảng viên",
      }),
    ).toHaveValue("");

    expect(
      screen.getByRole("option", {
        name: mockLecturer.fullName,
      }),
    ).toHaveValue(String(mockLecturer.id));
  });

  // Test 4
  it("should close the modal using the cancel button", async () => {
    const user = userEvent.setup();

    const { onClose } = renderModal();

    await waitForLecturers();

    await user.click(
      screen.getByRole("button", {
        name: "Hủy",
      }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);

    expect(createClass).not.toHaveBeenCalled();
    expect(updateClass).not.toHaveBeenCalled();
  });

  // Test 5
  it("should close the modal using the close button", async () => {
    const user = userEvent.setup();

    const { onClose } = renderModal();

    await waitForLecturers();

    await user.click(
      screen.getByRole("button", {
        name: "Đóng",
      }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // Test 6
  it("should reject an empty classroom code", async () => {
    const user = userEvent.setup();

    renderModal();

    await waitForLecturers();

    await user.type(getCodeInput(), "   ");

    await user.type(
      getNameInput(),
      "DevOps Advanced",
    );

    await user.selectOptions(
      screen.getByRole("combobox"),
      String(mockLecturer.id),
    );

    fireEvent.submit(
      getSaveButton().closest("form")!,
    );

    expect(toast.error).toHaveBeenCalledWith(
      "Vui lòng nhập đầy đủ thông tin",
    );

    expect(createClass).not.toHaveBeenCalled();
  });

  // Test 7
  it("should reject an empty classroom name", async () => {
    const user = userEvent.setup();

    renderModal();

    await waitForLecturers();

    await user.type(
      getCodeInput(),
      "DEVOPS02",
    );

    await user.type(getNameInput(), "   ");

    await user.selectOptions(
      screen.getByRole("combobox"),
      String(mockLecturer.id),
    );

    fireEvent.submit(
      getSaveButton().closest("form")!,
    );

    expect(toast.error).toHaveBeenCalledWith(
      "Vui lòng nhập đầy đủ thông tin",
    );

    expect(createClass).not.toHaveBeenCalled();
  });

  // Test 8
  it("should reject a missing lecturer", async () => {
    const user = userEvent.setup();

    renderModal();

    await waitForLecturers();

    await user.type(
      getCodeInput(),
      "DEVOPS02",
    );

    await user.type(
      getNameInput(),
      "DevOps Advanced",
    );

    fireEvent.submit(
      getSaveButton().closest("form")!,
    );

    expect(toast.error).toHaveBeenCalledWith(
      "Vui lòng nhập đầy đủ thông tin",
    );

    expect(createClass).not.toHaveBeenCalled();
  });

  // Test 9
  it("should create a classroom with trimmed values", async () => {
    const user = userEvent.setup();

    const { onClose, invalidateSpy } =
      renderModal(null);

    await waitForLecturers();

    await fillForm(
      user,
      "  DEVOPS02  ",
      "  DevOps Advanced  ",
    );

    await user.click(getSaveButton());

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    expect(createClass).toHaveBeenCalledWith({
      classCode: "DEVOPS02",
      className: "DevOps Advanced",
      lecturerId: mockLecturer.id,
    });

    expect(updateClass).not.toHaveBeenCalled();

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["classes"],
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["class"],
    });

    expect(toast.success).toHaveBeenCalledWith(
      "Tạo lớp thành công",
    );
  });

  // Test 10
  it("should update an existing classroom", async () => {
    const user = userEvent.setup();

    const { onClose, invalidateSpy } =
      renderModal(mockClassroom);

    await waitForLecturers();

    await fillForm(
      user,
      "DEVOPS03",
      "DevOps Updated",
    );

    await user.click(getSaveButton());

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    expect(updateClass).toHaveBeenCalledWith(
      mockClassroom.id,
      {
        classCode: "DEVOPS03",
        className: "DevOps Updated",
        lecturerId: mockLecturer.id,
      },
    );

    expect(createClass).not.toHaveBeenCalled();

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["classes"],
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ["class"],
    });

    expect(toast.success).toHaveBeenCalledWith(
      "Cập nhật lớp thành công",
    );
  });

  // Test 11
  it("should disable submission while lecturers are loading", async () => {
    let resolveRequest!: (
      value: Awaited<ReturnType<typeof getLecturers>>
    ) => void;

    vi.mocked(getLecturers).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    renderModal();

    expect(
      screen.getByText("Đang tải giảng viên..."),
    ).toBeInTheDocument();

    expect(getSaveButton()).toBeDisabled();

    await waitFor(() => {
      expect(getLecturers).toHaveBeenCalled();
    });

    resolveRequest([mockLecturer]);

    await waitForLecturers();

    expect(
      screen.queryByText("Đang tải giảng viên..."),
    ).not.toBeInTheDocument();

    expect(getSaveButton()).toBeEnabled();
  });

  // Test 12
  it("should handle lecturer loading errors", async () => {
    vi.mocked(getLecturers).mockRejectedValue(
      new Error("Network error"),
    );

    renderModal();

    expect(
      await screen.findByText(
        "Không thể tải danh sách giảng viên",
      ),
    ).toBeInTheDocument();

    expect(getSaveButton()).toBeDisabled();

    expect(createClass).not.toHaveBeenCalled();
  });

  // Test 13
  it("should disable controls while saving", async () => {
    const user = userEvent.setup();

    let resolveMutation!: (
      value: Awaited<ReturnType<typeof createClass>>
    ) => void;

    vi.mocked(createClass).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveMutation = resolve;
        }),
    );

    const { onClose } = renderModal();

    await waitForLecturers();

    await fillForm(user);

    await user.click(getSaveButton());

    await waitFor(() => {
      expect(getSaveButton()).toBeDisabled();
    });

    expect(
      screen.getByRole("button", {
        name: "Hủy",
      }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", {
        name: "Đóng",
      }),
    ).toBeDisabled();

    expect(
      getSaveButton().querySelector(
        "svg.animate-spin",
      ),
    ).toBeInTheDocument();

    expect(onClose).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(createClass).toHaveBeenCalled();
    });

    resolveMutation(mockClassroom);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  // Test 14
  it("should display an error when classroom creation fails", async () => {
    const user = userEvent.setup();

    const error = new Error(
      "Classroom code already exists",
    );

    vi.mocked(createClass).mockRejectedValue(error);

    const { onClose } = renderModal();

    await waitForLecturers();

    await fillForm(user);

    await user.click(getSaveButton());

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        getErrorMessage(error),
      );

      expect(getSaveButton()).toBeEnabled();
    });

    expect(onClose).not.toHaveBeenCalled();

    expect(toast.success).not.toHaveBeenCalled();
  });

  // Test 15
  it("should display an error when classroom update fails", async () => {
    const user = userEvent.setup();

    const error = new Error(
      "Classroom update failed",
    );

    vi.mocked(updateClass).mockRejectedValue(error);

    const { onClose } =
      renderModal(mockClassroom);

    await waitForLecturers();

    await fillForm(
      user,
      "DEVOPS04",
      "Updated Classroom",
    );

    await user.click(getSaveButton());

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        getErrorMessage(error),
      );

      expect(getSaveButton()).toBeEnabled();
    });

    expect(updateClass).toHaveBeenCalledTimes(1);

    expect(onClose).not.toHaveBeenCalled();

    expect(toast.success).not.toHaveBeenCalled();
  });
});
