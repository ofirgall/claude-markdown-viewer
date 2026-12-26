import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.spec.ts',
  globalSetup: './e2e/global-setup.ts',
  workers: 1,
  // Shared CI runners are several times slower than a laptop and their timing varies: the @perf specs (no long task
  // over 50 ms) run locally only, and timing-sensitive specs get retries there (reported as flaky, not hidden).
  retries: process.env.CI ? 2 : 0,
  grepInvert: process.env.CI ? /@perf/ : undefined,
  use: { baseURL: 'http://127.0.0.1:4789' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    // scroll anchoring is done by the page itself, so the list specs that depend on it also run in WebKit; so does the whole path of terminal images;
    // and what still runs while a page goes away differs between the two, where herdr-app shows the page in WebKit
    { name: 'webkit', use: { browserName: 'webkit' }, testMatch: ['**/list-anchor.spec.ts', '**/sticky.spec.ts', '**/terminal-images-live.spec.ts', '**/nvim-close.spec.ts'] },
  ],
  webServer: {
    command:
      'npx vite build -c vite.harness.config.ts && npx vite build -c vite.embed.config.ts --outDir ../../.harness-dist/embed && npx vite preview -c vite.harness.config.ts --host 127.0.0.1 --port 4789 --strictPort',
    url: 'http://127.0.0.1:4789/dev/render-harness.html',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
