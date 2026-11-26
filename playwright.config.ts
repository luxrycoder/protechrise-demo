import { defineConfig, devices } from "@playwright/test";

const APP_PORT = Number(process.env.E2E_PORT ?? 3100);
const STUB_PORT = Number(process.env.STUB_API_PORT ?? 3199);
const BASE_URL = `http://127.0.0.1:${APP_PORT}`;
const STUB_URL = `http://127.0.0.1:${STUB_PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        ...(process.env.PW_CHROME_CHANNEL ? { channel: process.env.PW_CHROME_CHANNEL } : {}),
      },
    },
  ],
  webServer: [
    {
      command: "node scripts/e2e-stub-api.mjs",
      url: `${STUB_URL}/api/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 15_000,
      env: { STUB_API_PORT: String(STUB_PORT) },
    },
    {
      command: `npx next start -H 127.0.0.1 -p ${APP_PORT}`,
      url: `${BASE_URL}/api/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: {
        API_ORIGIN: STUB_URL,
        SITE_URL: BASE_URL,
        DEV_NOINDEX: "true",
        // Fake IDs: consent.spec.ts answers every tracker request locally.
        GA_MEASUREMENT_ID: "G-E2ETEST",
        META_PIXEL_IDS: "1000000001",
      },
    },
  ],
});
