// A plugin upgrade while a page is open (task 13.3, the automated part): `mdp daemon --ensure` from a newer plugin
// replaces the running daemon, and the open page reloads into the new build by itself (the SSE `version` event).
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { test, expect } from './test'
import { makeDirs, rmDirs, socketPost, type DaemonHandle, type Dirs } from './daemon'
import { BASIC, META, Pusher } from './fixtures'

const dist = path.resolve(import.meta.dirname, '..', 'dist')

/** A plugin folder as the plugin cache has it: dist/ beside .claude-plugin/plugin.json, which stamps the daemon's version. */
function pluginRoot(base: string, name: string, version: string): string {
  const root = path.join(base, name)
  fs.cpSync(dist, path.join(root, 'dist'), { recursive: true })
  fs.mkdirSync(path.join(root, '.claude-plugin'), { recursive: true })
  fs.writeFileSync(path.join(root, '.claude-plugin', 'plugin.json'), JSON.stringify({ name: 'markdown-preview', version }))
  return root
}

/** What the mod runs on every session start and /mdp. */
function ensure(root: string, d: Dirs): { port: number; token: string; version: string } {
  const out = execFileSync('node', [path.join(root, 'dist', 'mdp.mjs'), 'daemon', '--ensure', '--run-dir', d.runDir], {
    env: { ...process.env, MDP_SESSIONS_DIR: d.sessionsDir, AGENTS_BRIDGE_DIR: d.bridgeDir, MDP_IDLE_MS: '600000' },
    timeout: 30_000,
  }).toString()
  return JSON.parse(out.trim().split('\n').at(-1)!)
}

const info = (d: Dirs) => JSON.parse(fs.readFileSync(path.join(d.runDir, 'daemon.json'), 'utf8')) as { pid: number; port: number; version: string }

let dirs: Dirs
test.beforeEach(() => { dirs = makeDirs() })
test.afterEach(() => {
  try { process.kill(info(dirs).pid, 'SIGKILL') } catch { /* already gone */ }
  rmDirs(dirs)
})

test('upgrading the plugin mid-session: the open page reloads into the new version without any action', async ({ page }) => {
  const oldRoot = pluginRoot(dirs.base, 'v100', '1.0.0')
  const newRoot = pluginRoot(dirs.base, 'v101', '1.0.1')
  fs.writeFileSync(path.join(newRoot, 'dist', 'web', 'assets', 'zz-upgrade.js'), '// the new build') // a different page build

  const a = ensure(oldRoot, dirs)
  expect(a.version).toBe('1.0.0')
  const sock = path.join(dirs.runDir, 'ingest.sock')
  const p = new Pusher({ push: body => socketPost(sock, '/ingest', body) } as unknown as DaemonHandle, 'upgrade-1')
  await p.push(BASIC, { meta: META })

  const navs: string[] = []
  page.on('framenavigated', f => { if (f === page.mainFrame()) navs.push(f.url()) })
  await page.goto(`http://127.0.0.1:${a.port}/s/upgrade-1?k=${a.token}`)
  await expect(page.getByTestId('turn')).toHaveCount(3)
  await page.evaluate(() => { (window as any).__marker = 'old page' })
  expect((await page.request.get(`http://127.0.0.1:${a.port}/assets/zz-upgrade.js`)).status()).toBe(404)
  const navsBefore = navs.length
  const oldPid = info(dirs).pid

  // a session of the new version starts (or /mdp runs): its --ensure replaces the daemon
  const b = ensure(newRoot, dirs)
  expect(b.version).toBe('1.0.1')
  expect(info(dirs).version).toBe('1.0.1')
  expect(info(dirs).pid).not.toBe(oldPid)
  expect(b.port).toBe(a.port) // the page's address keeps working

  // no key, no click: the page's stream reconnects, sees another build and reloads
  // a read that lands mid-navigation throws ("execution context was destroyed"): that is "not yet", not a failure
  await expect.poll(() => page.evaluate(() => (window as any).__marker ?? 'reloaded').catch(() => 'navigating'), { timeout: 20_000 }).toBe('reloaded')
  await expect(page.getByTestId('turn')).toHaveCount(3)
  await expect(page.getByTestId('turn').nth(2)).toContainText('Live answer.')
  await expect(page.getByTestId('conn')).toHaveCount(0)
  expect(navs.length).toBeGreaterThan(navsBefore)
  // and it is the new build that serves it
  expect((await page.request.get(`http://127.0.0.1:${b.port}/assets/zz-upgrade.js`)).status()).toBe(200)

  // the session keeps going on the new daemon
  await p.append([BASIC[0]!, { ...BASIC[1]!, text: 'Answer after the upgrade.' } as any])
  await expect(page.getByTestId('turn')).toHaveCount(4)
})
