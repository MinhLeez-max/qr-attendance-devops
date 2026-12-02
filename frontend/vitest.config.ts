
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  test: {
    environment: "jsdom",

    environmentOptions: {
      jsdom: {
        url: "http://localhost:5173",
      },
    },

    globals: false,

    setupFiles: ["./src/tests/setup.ts"],

    include: [
      "src/tests/**/*.test.ts",
      "src/tests/**/*.test.tsx",
    ],

    clearMocks: true,

    restoreMocks: true,

    testTimeout: 10000,

    coverage: {
      provider: "v8",

      reportsDirectory: "./coverage",

      reporter: [
        "text",
        "html",
        "lcov",
        "json-summary",
      ],

      include: [
        "src/**/*.{ts,tsx}",
      ],

      exclude: [
        "src/tests/**",
        "src/**/*.d.ts",
        "src/types/**",
        "src/main.tsx",
      ],
    },
  },
});
