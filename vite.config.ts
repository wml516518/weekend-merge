import { fileURLToPath, URL } from "node:url";

import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";
import { localFunctions } from "./scripts/local-functions";

export default defineConfig({
  plugins: [react(), localFunctions()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
    css: true,
    // Nested git worktrees ship their own (older) node_modules and test files.
    // Excluding them keeps the root suite deterministic and offline-safe.
    exclude: [...configDefaults.exclude, "**/.worktrees/**", "**/dist-server/**"],
  },
});
