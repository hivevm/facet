/**
 * The screen reader check of issue #30 with Guidepup (ACC-checked-by-machines): VoiceOver with
 * WebKit on macOS, NVDA with Chromium and Firefox on Windows. It needs a machine set up for it (npx
 * @guidepup/setup setup), so it runs on GitHub every two months
 * (.github/workflows/screen-readers.yml), not with bun test.
 *   npx playwright test -c test/screen-reader/playwright.config.ts --project voiceover-webkit
 */
import { devices } from '@playwright/test';
import { withGuidepup } from '@guidepup/playwright';
import { fileURLToPath } from 'node:url';

const port = 4173, root = fileURLToPath(new URL('../..', import.meta.url));

export default withGuidepup({
  testDir: '.',
  testMatch: '*.sr.ts',
  outputDir: '../../test-results/screen-reader',
  reportSlowTests: null,
  timeout: 5 * 60 * 1000,
  // A screen reader on a runner misses a key now and then; a second try tells that from a problem
  // of facet.
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never', outputFolder: '../../test-results/screen-reader-report' }]] : 'list',
  use: { baseURL: `http://localhost:${port}` },
  webServer: { command: `bun test/screen-reader/serve.ts ${port}`, cwd: root, url: `http://localhost:${port}/`, timeout: 120_000, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'voiceover-webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'nvda-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'nvda-firefox', use: { ...devices['Desktop Firefox'] } },
  ],
});
