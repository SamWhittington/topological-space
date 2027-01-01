import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import { args } from './tests/chromium.ts';

const PORT = Number(process.env.PORT ?? 4173);
const CI = !!process.env.CI;
const PHONE = 'phone.spec.ts';

/** On a Mac this Firefox does not start without a home of its own. */
const home = resolve('node_modules/.tmp/firefox');
mkdirSync(`${home}/Library/Application Support/Firefox`, { recursive: true });
mkdirSync(`${home}/Library/Caches`, { recursive: true });
const env = { ...process.env, HOME: home, CFFIXED_USER_HOME: home } as Record<string, string>;

export default defineConfig({
  testDir: 'e2e',
  // One set of pictures, for every browser and system.
  snapshotPathTemplate: 'e2e/pictures/{arg}{ext}',
  timeout: CI ? 300_000 : 40_000,
  expect: { timeout: CI ? 180_000 : 15_000 },
  fullyParallel: true,
  forbidOnly: CI,
  workers: CI ? 2 : 4,
  reporter: CI ? [['github'], ['line']] : 'line',
  // Small pictures: what is tested does not depend on their size, and software draws them in time.
  use: { baseURL: `http://localhost:${PORT}`, viewport: { width: 900, height: 600 } },
  projects: [
    {
      name: 'chromium',
      testIgnore: PHONE,
      use: {
        channel: 'chromium',
        launchOptions: { args },
      },
    },
    { name: 'firefox', testIgnore: PHONE, use: { browserName: 'firefox', launchOptions: { env } } },
    { name: 'webkit', testIgnore: PHONE, use: { browserName: 'webkit' } },
    {
      name: 'phone',
      testMatch: PHONE,
      use: { ...devices['iPhone 15'], browserName: 'webkit', deviceScaleFactor: 1 },
    },
  ],
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: !CI,
  },
});
