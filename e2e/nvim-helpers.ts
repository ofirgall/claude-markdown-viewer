// Shared by the specs of vim mode against a real daemon and nvim (nvim.spec.ts, nvim-page.spec.ts).
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'
import { editorClient, stubPlugin, type EditorClient, type StubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { createControlStub, type ControlStub } from './control-stub'
import { COMMANDS, makeWorkspace } from './complete-helpers'

const hasNvim = (() => { try { execFileSync('nvim', ['--version'], { stdio: 'ignore' }); return true } catch { return false } })()
export const SESSION = 'nvim-1'

export interface Nv { dirs: Dirs; d: DaemonHandle; stub: BridgeStub; plugin: StubPlugin; editor: EditorClient; ctl: ControlStub; ws: string }

/** Skips without nvim, and gives each test its own daemon; the fields are filled in as it starts. */
export function useNvim(): Nv {
  const c = {} as Nv
  test.skip(!hasNvim, 'nvim is not installed')
  test.use({ viewport: { width: 1280, height: 800 } })
  test.beforeEach(async () => {
    c.dirs = makeDirs()
    c.ws = makeWorkspace(c.dirs.base)
    c.stub = await createBridgeStub({ dir: c.dirs.bridgeDir })
    c.d = await startDaemon(c.dirs)
  })
  test.afterEach(async () => {
    await c.ctl?.disconnect()
    await c.d.stop() // ends its nvims
    await c.stub.dispose()
    rmDirs(c.dirs)
  })
  return c
}

export async function start(c: Nv, page: Page, nvimCommand = 'nvim --clean', reply = 'Reply.') {
  const p = new Pusher(c.d, SESSION)
  await p.push([user('Prompt'), asst(reply)], { meta: { ...META, workspace: c.ws }, options: { vimMode: true, nvimCommand }, ended: true })
  c.plugin = stubPlugin(c.stub, SESSION, ['read', 'fill', 'submit', 'steer'])
  c.editor = editorClient(c.stub, SESSION)
  c.ctl = createControlStub(c.d, SESSION, { cwd: c.ws })
  await c.ctl.connect()
  await c.ctl.commands(COMMANDS)
  await open(c, page)
}
/** the session's page, also in a second tab */
export async function open(c: Nv, page: Page) {
  await page.goto(c.d.url(SESSION))
  await expect(page.getByTestId('mode-chip')).toBeVisible()
  await expect(page.getByTestId('composer')).toBeVisible()
  await expect(page.getByTestId('turn').first()).toBeAttached()
}
/** a config of this test's own, as the command that loads it */
export function config(c: Nv, lua: string): string {
  const init = path.join(c.dirs.base, 'init.lua')
  fs.writeFileSync(init, lua)
  return `nvim -u ${init} -i NONE`
}

export const box = (page: Page) => page.getByTestId('composer-input')
export const mode = (page: Page) => page.getByTestId('nvim-mode')
/** `i` on the page, then what is typed at once */
export async function enter(page: Page) {
  await page.keyboard.press('i')
  await expect(box(page)).toBeFocused()
}
export const ready = async (page: Page) => { await enter(page); await expect(mode(page)).toHaveText('Insert') }
export const normal = async (page: Page) => { await page.keyboard.press('Escape'); await expect(mode(page)).toHaveText('Normal') }
/** `:…` and Enter, from normal mode */
export const ex = async (page: Page, cmd: string) => { await page.keyboard.type(`:${cmd}`); await page.keyboard.press('Enter') }
/** the process groups of this daemon's nvims */
export const nvims = (c: Nv) => fs.existsSync(path.join(c.dirs.runDir, 'nvim'))
  ? fs.readdirSync(path.join(c.dirs.runDir, 'nvim')).filter(f => f.endsWith('.json')).map(f => Number(f.slice(0, -5)))
  : []
