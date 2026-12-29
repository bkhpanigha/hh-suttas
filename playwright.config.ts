import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4387";

export default defineConfig({
  testDir: "./src/tests/e2e",
  use: {
    baseURL,
    channel: "chromium",
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium-bfcache-disabled",
      // Playwright disables BFCache by default.
      use: { browserName: "chromium" },
    },
    {
      name: "chromium-bfcache-enabled",
      testMatch: ["**/settings-restoration.spec.ts", "**/bookmarks/restoration.spec.ts"],
      use: {
        browserName: "chromium",
        launchOptions: { ignoreDefaultArgs: ["--disable-back-forward-cache"] },
      },
    },
  ],
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4387",
    url: baseURL,
    reuseExistingServer: false,
  },
});
