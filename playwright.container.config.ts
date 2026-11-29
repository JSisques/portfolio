import { defineConfig } from "@playwright/test";

// ADR-0013: tests against a running container image (docs/container.md).
// No web server and no browser: the suite only makes HTTP requests, so the
// page's Turnstile script is never loaded from Cloudflare.
export default defineConfig({
  testDir: "tests/container",
  testMatch: "**/*.spec.ts",
  forbidOnly: !!process.env.CI,
  timeout: 30_000,
  use: {
    baseURL: process.env.CONTAINER_URL ?? "http://localhost:8080",
  },
  reporter: process.env.CI ? "dot" : "list",
});
