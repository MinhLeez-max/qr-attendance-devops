
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { downloadCSV } from "../../utils/csv";

const mockURL = "blob:http://localhost/mock-csv";

const createObjectURL = vi.fn();
const revokeObjectURL = vi.fn();

function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve(String(reader.result));
    };

    reader.onerror = () => {
      reject(reader.error);
    };

    reader.readAsText(blob);
  });
}

async function getCSVContent(): Promise<string> {
  const blob = createObjectURL.mock.calls[0][0] as Blob;

  return readBlob(blob);
}

describe("downloadCSV", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    createObjectURL.mockReturnValue(mockURL);

    vi.stubGlobal(
      "URL",
      Object.assign(
        class extends URL {},
        {
          createObjectURL,
          revokeObjectURL,
        },
      ),
    );

    vi.spyOn(
      HTMLAnchorElement.prototype,
      "click",
    ).mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  // Test 1
  it("should generate CSV headers and rows", async () => {
    downloadCSV(
      "attendance.csv",
      ["ID", "Name"],
      [
        [1, "Student One"],
        [2, "Student Two"],
      ],
    );

    const content = await getCSVContent();

    expect(content).toBe(
      '"ID","Name"\r\n' +
      '"1","Student One"\r\n' +
      '"2","Student Two"',
    );
  });

  // Test 2
  it("should preserve Vietnamese characters", async () => {
    downloadCSV(
      "sinh-vien.csv",
      ["Họ tên", "Trạng thái"],
      [
        ["Nguyễn Văn An", "Có mặt"],
      ],
    );

    const content = await getCSVContent();

    expect(content).toContain("Nguyễn Văn An");
    expect(content).toContain("Có mặt");
  });

  // Test 3
  it("should preserve commas inside CSV fields", async () => {
    downloadCSV(
      "classes.csv",
      ["Class"],
      [
        ["DevOps, Docker"],
      ],
    );

    expect(await getCSVContent()).toBe(
      '"Class"\r\n"DevOps, Docker"',
    );
  });

  // Test 4
  it("should escape double quotes", async () => {
    downloadCSV(
      "quotes.csv",
      ["Text"],
      [
        ['Hello "World"'],
      ],
    );

    expect(await getCSVContent()).toBe(
      '"Text"\r\n"Hello ""World"""',
    );
  });

  // Test 5
  it("should preserve multiline field values", async () => {
    downloadCSV(
      "multiline.csv",
      ["Note"],
      [
        ["Line 1\nLine 2"],
      ],
    );

    expect(await getCSVContent()).toBe(
      '"Note"\r\n"Line 1\nLine 2"',
    );
  });

  // Test 6
  it("should convert null and undefined to empty fields", async () => {
    downloadCSV(
      "empty.csv",
      ["A", "B"],
      [
        [null, undefined],
      ],
    );

    expect(await getCSVContent()).toBe(
      '"A","B"\r\n"",""',
    );
  });

  // Test 7
  it("should convert numbers and booleans to strings", async () => {
    downloadCSV(
      "types.csv",
      ["Number", "Active", "Disabled"],
      [
        [100, true, false],
      ],
    );

    expect(await getCSVContent()).toBe(
      '"Number","Active","Disabled"\r\n' +
      '"100","true","false"',
    );
  });

  // Test 8
  it("should generate a header-only CSV", async () => {
    downloadCSV(
      "headers.csv",
      ["ID", "Name"],
      [],
    );

    expect(await getCSVContent()).toBe(
      '"ID","Name"',
    );
  });

  // Tests 9-15
  it.each([
    "=1+1",
    "+123",
    "-123",
    "@SUM(A1)",
    "  =1+1",
    "\tHello",
    "\r\nHello",
  ])(
    "should prevent formula injection for %j",
    async (value) => {
      downloadCSV(
        "security.csv",
        ["Value"],
        [[value]],
      );

      expect(await getCSVContent()).toBe(
        `"Value"\r\n"'${value}"`,
      );
    },
  );

  // Test 16
  it("should protect formula-like headers", async () => {
    downloadCSV(
      "headers.csv",
      ["=1+1"],
      [],
    );

    expect(await getCSVContent()).toBe(
      "\"'=1+1\"",
    );
  });

  // Test 17
  it("should create a CSV blob with UTF-8 MIME type", () => {
    downloadCSV(
      "attendance.csv",
      ["ID"],
      [[1]],
    );

    expect(createObjectURL)
      .toHaveBeenCalledTimes(1);

    const blob =
      createObjectURL.mock.calls[0][0] as Blob;

    expect(blob).toBeInstanceOf(Blob);

    expect(blob.type).toBe(
      "text/csv;charset=utf-8;",
    );
  });

  // Test 18
  it("should include a UTF-8 byte order mark", async () => {
    downloadCSV(
      "utf8.csv",
      ["Name"],
      [["Nguyễn Văn An"]],
    );

    const blob =
      createObjectURL.mock.calls[0][0] as Blob;

    const buffer = await new Promise<ArrayBuffer>(
      (resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
          resolve(reader.result as ArrayBuffer);
        };

        reader.onerror = () => {
          reject(reader.error);
        };

        reader.readAsArrayBuffer(blob);
      },
    );

    const bytes = new Uint8Array(buffer);

    expect(Array.from(bytes.slice(0, 3)))
      .toEqual([0xef, 0xbb, 0xbf]);
  });

  // Test 19
  it("should create and click a download link", () => {
    const clickSpy = vi.mocked(
      HTMLAnchorElement.prototype.click,
    );

    downloadCSV(
      "attendance-report.csv",
      ["ID"],
      [[1]],
    );

    expect(clickSpy).toHaveBeenCalledTimes(1);

    const link =
      clickSpy.mock.contexts[0] as HTMLAnchorElement;

    expect(link.download).toBe(
      "attendance-report.csv",
    );

    expect(link.href).toBe(mockURL);
  });

  // Test 20
  it("should remove the download link after clicking", () => {
    const clickSpy = vi.mocked(
      HTMLAnchorElement.prototype.click,
    );

    downloadCSV(
      "attendance.csv",
      ["ID"],
      [[1]],
    );

    const link =
      clickSpy.mock.contexts[0] as HTMLAnchorElement;

    expect(document.body.contains(link))
      .toBe(false);
  });

  // Test 21
  it("should revoke the object URL after one second", () => {
    vi.useFakeTimers();

    downloadCSV(
      "attendance.csv",
      ["ID"],
      [[1]],
    );

    expect(revokeObjectURL)
      .not.toHaveBeenCalled();

    vi.advanceTimersByTime(999);

    expect(revokeObjectURL)
      .not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);

    expect(revokeObjectURL)
      .toHaveBeenCalledTimes(1);

    expect(revokeObjectURL)
      .toHaveBeenCalledWith(mockURL);
  });
});
