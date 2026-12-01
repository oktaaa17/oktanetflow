import { defineConfig } from "vitest/config";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("../", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["docs/.vitepress/theme/**/__tests__/**/*.spec.ts"],
    testTimeout: 15000,
    maxWorkers: 4,
  },
});
