// Specs import `test` from here: the header is pinned open so they can click its buttons directly.
// e2e/header.spec.ts covers the collapsed header with the plain Playwright test.
import { test as base } from '@playwright/test'

export * from '@playwright/test'
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => { try { localStorage.setItem('cp-header', 'pinned') } catch { /* ignore */ } })
    await use(page)
  },
})
