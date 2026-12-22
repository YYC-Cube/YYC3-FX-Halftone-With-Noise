import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/app/components/ui/use-mobile.ts", "src/app/components/ui/utils.ts", "src/app/App.tsx"],
      exclude: ["src/**/*.d.ts", "src/main.tsx", "**/*.test.*", "**/__tests__/**"],
      thresholds: {"statements": 54, "branches": 58, "functions": 43, "lines": 61},
    },
  },
});
