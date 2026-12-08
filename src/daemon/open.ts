// `mdp open <url|path> [--browser] [--down]`: open a page in a herdr-app web
// pane when run inside herdr-app, else in the browser.
import { spawn, spawnSync } from 'node:child_process'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export function inHerdr(): boolean {
  return !!(process.env.HC_TERMINAL_SOCKET || process.env.HERDR_APP_HOME) &&
    spawnSync('herdr-app', ['--version'], { stdio: 'ignore' }).error === undefined
}

export function openUrl(url: string, { browser = false, down = false } = {}): { how: 'herdr' | 'browser'; pane?: string } {
  if (!browser && inHerdr()) {
    // beside you: the keyboard stays in the pane you ran it from
    const args = JSON.stringify({ direction: down ? 'down' : 'right', mod: '@web', props: { url }, focus: false })
    const r = spawnSync('herdr-app', ['do', 'pane.split', args], { encoding: 'utf8' })
    if (r.status === 0 && !/error|no mod/i.test(r.stdout + r.stderr)) {
      let pane: string | undefined
      try { pane = JSON.parse(r.stdout).pane } catch { /* no id printed */ }
      return { how: 'herdr', pane }
    }
  }
  const [cmd, ...args] = process.platform === 'darwin' ? ['open', url]
    : process.platform === 'win32' ? ['cmd', '/C', 'start', '', url]
    : ['xdg-open', url]
  spawn(cmd!, args, { stdio: 'ignore', detached: true }).unref()
  return { how: 'browser' }
}

export function openCommand(argv: string[]): number {
  const flags = new Set(argv.filter(a => a.startsWith('--')))
  const target = argv.find(a => !a.startsWith('--'))
  if (!target) { console.error('usage: mdp open <url|path> [--browser] [--down]'); return 2 }
  const url = /^[a-z][\w+.-]*:/i.test(target) ? target : pathToFileURL(path.resolve(target)).href
  const { how, pane } = openUrl(url, { browser: flags.has('--browser'), down: flags.has('--down') })
  // the token in the link is not echoed
  console.log(`opened in ${how}${pane ? ` (pane ${pane})` : ''}: ${url.replace(/([?&]k=)[^&#]*/, '$1…')}`)
  return 0
}
