/**
 * playwright.config.ts
 *
 * End-to-end tests of the site in the system Chrome (no browser download), on four screen
 * classes: desktop, laptop, tablet and phone. `npm run e2e -- <name>` runs e2e/<name>.spec.ts.
 * Each builder uses its own port through E2E_PORT, so several dev servers can run side by side.
 */
import { defineConfig } from '@playwright/test';

// No @types/node in this project: only the env var is needed.
declare const process: { env: Record<string, string | undefined> };
const PORT = process.env.E2E_PORT ?? '5180';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${PORT}`, channel: 'chrome' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1920, height: 1080 } } },
    { name: 'laptop', use: { viewport: { width: 1366, height: 768 } } },
    { name: 'tablet', use: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: true,
  },
});
