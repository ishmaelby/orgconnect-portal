// Playwright configuration
// Without BASE_URL the tests start a local web server for the app/ folder.
// With BASE_URL (e.g. the S3 website URL) they test the deployed site.
import { defineConfig, devices } from "@playwright/test";

const deployedUrl = process.env.BASE_URL;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: deployedUrl || "http://127.0.0.1:8080",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop-chrome", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: deployedUrl
    ? undefined
    : { command: "node scripts/serve.mjs", url: "http://127.0.0.1:8080", reuseExistingServer: !process.env.CI },
});
