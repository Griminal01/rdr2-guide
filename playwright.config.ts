import { defineConfig } from '@playwright/test';

/**
 * End-to-end checks in a real browser at a phone's size: the production build
 * (`npm run build`), served the way GitHub Pages serves it (`vite preview` at
 * /rdr2-guide/). Run with `npm run test:e2e`.
 */
const PORT = 4173;
const BASE = `http://localhost:${PORT}/rdr2-guide/`;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE,
    // A large Android phone held upright, with touch.
    viewport: { width: 412, height: 915 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    locale: 'en-GB',
    // Most tests run without the service worker so a background install can
    // never reload the page mid-test; the offline test turns it back on.
    serviceWorkers: 'block',
    trace: 'off',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'mobile-412x915' }],
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort`,
    url: BASE,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
