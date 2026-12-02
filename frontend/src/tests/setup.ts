
import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";

import {
  beforeAll,
  afterEach,
  afterAll,
  vi,
} from "vitest";

import { server } from "./mocks/server";

// Mock window.matchMedia cho môi trường jsdom
Object.defineProperty(window, "matchMedia", {
  writable: true,
  configurable: true,

  value: vi.fn().mockImplementation(
    (query: string) => ({
      matches: false,
      media: query,
      onchange: null,

      addListener: vi.fn(),
      removeListener: vi.fn(),

      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),

      dispatchEvent: vi.fn(() => true),
    }),
  ),
});

// Khởi động MSW
beforeAll(() => {
  server.listen({
    onUnhandledFrame: "error",
  });
});

// Dọn dẹp sau mỗi test
afterEach(() => {
  cleanup();

  server.resetHandlers();

  localStorage.clear();
  sessionStorage.clear();
});

// Đóng MSW
afterAll(() => {
  server.close();
});
