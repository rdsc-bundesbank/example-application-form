import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright config for the example application. Boots the Vite dev server
 * (which serves both entry points — `/` = external, `/internal.html` = internal)
 * and runs the specs in tests/. Mirrors the RDSC app's setup.
 */
const PORT = 5176;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'list' : [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
