import { defineConfig, devices } from '@playwright/test';

const EXTERNAL_PORT = 5176;
const INTERNAL_PORT = 5177;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // The HTML report (playwright-report/) gives a visual overview of every test,
  // with a screenshot per test and the snapshots from visual-overview.spec.ts.
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on-first-retry',
    screenshot: 'on',
    // A video of every test, so the report shows each one in action.
    video: { mode: 'on', size: { width: 1280, height: 720 } },
  },
  projects: [
    {
      name: 'external',
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${EXTERNAL_PORT}` },
    },
    {
      name: 'internal',
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${INTERNAL_PORT}` },
    },
  ],
  webServer: [
    {
      command: `npm run dev:external -- --port ${EXTERNAL_PORT} --strictPort --bypass-lock`,
      url: `http://localhost:${EXTERNAL_PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: `npm run dev:internal -- --port ${INTERNAL_PORT} --strictPort --bypass-lock`,
      url: `http://localhost:${INTERNAL_PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
