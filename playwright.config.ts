import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests against the production build: `npm run build`, then `npm run test:e2e`.
 * First time on a computer: `npx playwright install chromium`, or set PW_CHANNEL=chrome to use installed Chrome.
 */
const browser = { channel: process.env.PW_CHANNEL };

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173', contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...browser } },
    { name: 'phone', use: { ...devices['Pixel 7'], ...browser } },
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
});
