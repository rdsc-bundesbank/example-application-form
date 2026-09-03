import { defineConfig, devices } from '@playwright/test';

const EXTERNAL_PORT = 5176;
const INTERNAL_PORT = 5177;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'list' : [['list']],
  use: {
    trace: 'on-first-retry',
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
      command: `npm run dev:external -- --port ${EXTERNAL_PORT} --strictPort`,
      url: `http://localhost:${EXTERNAL_PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: `npm run dev:internal -- --port ${INTERNAL_PORT} --strictPort`,
      url: `http://localhost:${INTERNAL_PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
