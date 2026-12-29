import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    // Form tests type key by key, which takes seconds on a busy machine.
    testTimeout: 20_000,
  },
  resolve: {
    alias: {
      // Mirrors the "@/*" path alias from tsconfig.json so test files can
      // import components the same way the app does.
      "@": fromRoot("./src"),
      // Next.js resolves this marker package itself. Outside Next.js it throws
      // on import, by design.
      "server-only": fromRoot("./src/test/server-only.ts"),
    },
  },
});
