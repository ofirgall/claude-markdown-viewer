import fs from 'node:fs'
import path from 'node:path'
import { expect, type Page } from '@playwright/test'
import type { SessionMessage } from '../src/shared/messages'
import { startDaemon, makeDirs, rmDirs, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher } from './fixtures'
import { pushAll } from './fixtures/big'

export interface Ctx { dirs: Dirs; d: DaemonHandle }

/** A daemon serving a snapshot of dist/web, so a rebuild of dist/ while the test runs cannot change the page under it. */
export async function setup(): Promise<Ctx> {
  const dirs = makeDirs()
  const webRoot = path.join(dirs.base, 'web')
  fs.cpSync(path.resolve(import.meta.dirname, '..', 'dist', 'web'), webRoot, { recursive: true })
  return { dirs, d: await startDaemon(dirs, { webRoot }) }
}
export async function teardown(c: Ctx): Promise<void> {
  await c.d.kill()
  rmDirs(c.dirs)
}

export const SESSION = 'list-1'

/** Push `msgs` (in slices) and open the page; resolves once the list has started (a section exists). */
export async function open(page: Page, c: Ctx, msgs: SessionMessage[], hash = ''): Promise<Pusher> {
  const p = new Pusher(c.d, SESSION)
  await pushAll(p, msgs, 40, { meta: META })
  await page.goto(c.d.url(SESSION, hash))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  return p
}

export const mounted = (page: Page) => page.locator('section.turn[data-mounted="true"]').count()
export const scrollY = (page: Page) => page.evaluate(() => window.scrollY)
export const atBottom = (page: Page) =>
  page.evaluate(() => { const e = document.scrollingElement!; return e.scrollHeight - e.clientHeight - e.scrollTop <= 2 })
export const headerH = (page: Page) => page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().height)
/** viewport top of section n */
export const topOf = (page: Page, n: number) =>
  page.evaluate(k => document.querySelector(`section.turn[data-n=\"${k}\"]`)!.getBoundingClientRect().top, n)
/** Let the page settle: two frames plus observers. */
export const settle = (page: Page, ms = 250) => page.evaluate(ms => new Promise(r => setTimeout(r, ms)), ms)
