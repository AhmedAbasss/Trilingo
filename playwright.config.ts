import { defineConfig, devices } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${port}`, locale: "en-US" },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Locally use the installed Chrome; CI installs Chromium.
        channel: process.env.CI ? undefined : "chrome",
      },
    },
  ],
  webServer: {
    // Expects `npm run build` to have run.
    command: `npm run start -- -p ${port}`,
    url: `http://localhost:${port}/en`,
    reuseExistingServer: !process.env.CI,
  },
});
