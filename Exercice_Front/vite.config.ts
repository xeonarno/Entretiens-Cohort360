/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "^/(Patient|Medication|Prescription|health|api)": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    exclude: ["tests/e2e/**"],
    environment: "jsdom",
    setupFiles: "./test-support/setup-vitest.ts",
    css: false,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/main.tsx",
        "src/vite-env.d.ts",
        "src/app/App.tsx",
        "src/app/router.tsx",
        "src/**/*.d.ts",
        "src/**/application/ports.ts",
        "src/lib/api/types.ts",
        "src/shared/types/**",
      ],
      thresholds: {
        lines: 92,
        statements: 92,
        functions: 92,
        branches: 90,
      },
    },
  },
});
