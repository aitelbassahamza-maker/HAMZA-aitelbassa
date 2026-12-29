import { defineConfig, devices } from '@playwright/test';

/**
 * Runs the main journeys in a browser.
 *   npm run build && npm run test:e2e       starts the demo by itself
 *   BASE_URL=https://... npm run test:e2e   uses a running installation (test accounts are created there)
 */
const baseURL = process.env.BASE_URL ?? 'http://localhost:3200';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  workers: 4,
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL, ...devices['Desktop Chrome'], locale: 'fr-FR', screenshot: 'only-on-failure',
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
  webServer: process.env.BASE_URL ? undefined : { command: 'npx next start -p 3200', url: `${baseURL}/fr`, env: { DEMO_MODE: 'true', SITE_URL: baseURL, DEMO_DATA_DIR: '.data/e2e' }, timeout: 60_000 },
});
