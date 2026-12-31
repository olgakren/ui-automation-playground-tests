import { defineConfig, devices } from '@playwright/test';

const siteUrl =
  process.env.PLAYGROUND_URL ?? 'https://olgakren.github.io/ui-automation-playground/';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    // The trailing slash matters: without it, relative paths lose the last URL segment.
    baseURL: siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
