import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run against a production build on port 3100.
 * Install a browser once with `npx playwright install chromium`, or point
 * PLAYWRIGHT_CHROME_PATH at an existing Chrome/Chromium executable.
 */
const executablePath = process.env.PLAYWRIGHT_CHROME_PATH || undefined;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run build && npm run start -- -p 3100",
    url: "http://127.0.0.1:3100",
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    // Make sure the tutor is off for the "works without AI" check.
    env: { AI_ENABLED: "false", NEXT_TELEMETRY_DISABLED: "1" },
  },
});
