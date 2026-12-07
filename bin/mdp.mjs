#!/usr/bin/env node
// mdp: a live preview of any Markdown file, on the same page as the
// conversation preview (web/), with the same look.
//
//   mdp <file.md>        write the file's page, keep it live, open it
//   mdp open <url|path>  open a page: a herdr-app web pane when run inside
//                           herdr-app, else the browser (the plugin's
//                           /markdown command uses this)
//   mdp url <file.md>    print the file's page URL
//   ... | mdp [-]        show what is piped in (a snapshot, not watched)
//
// Options: --browser (skip herdr-app), --no-open, --fg (watch in the
// foreground instead of a background watcher), --down (split below, not right).
//
// A file:// page can load scripts but not read files, so, as the plugin does
// for a conversation, mdp writes the file into a script (data.js) the page
// reloads every second: ~/.claude/markdown-preview/f-<hash>/. A background
// watcher rewrites it when the file changes, and quits a day after the last
// change or when the file is gone.

import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const HOME = os.homedir()
const BASE = path.join(HOME, '.claude', 'markdown-preview')
const SHARED = path.join(BASE, '_assets')
const ASSETS = ['index.html', 'app.css', 'app.js']
const IDLE_MS = 24 * 3600_000
const FILE_MAX = 3_500_000

// the same hash the plugin uses (hooks/register.tsx)
const hashOf = s => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}
const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/
const newer = (a, b) => {
  const [x, y] = [a, b].map(v => (SEMVER.exec(v) ?? []).slice(1).map(Number))
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]
  return false
}
const fileUrl = p => `file://${p.split(path.sep).map(encodeURIComponent).join('/')}`
const write = (p, text) => {
  fs.mkdirSync(path.dirname(p), { recursive: true })
  const tmp = `${p}.${process.pid}.tmp`
  fs.writeFileSync(tmp, text)
  fs.renameSync(tmp, p) // the page never loads half a file
}

// The shared page, as the plugin writes it: kept when a newer plugin wrote it.
function syncShared() {
  const files = ASSETS.map(n => fs.readFileSync(path.join(ROOT, 'web', n), 'utf8'))
  const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8')).version ?? ''
  const version = hashOf(files.join('\0')).toString(36)
  let there = {}
  try { there = JSON.parse(/__mdpAssets\((.*)\)/.exec(fs.readFileSync(path.join(SHARED, 'version.js'), 'utf8'))[1]) } catch { /* none yet */ }
  if (there.version === version || (there.plugin && SEMVER.test(there.plugin) && SEMVER.test(plugin) && newer(there.plugin, plugin))) return
  ASSETS.forEach((name, i) => write(path.join(SHARED, name), name === 'index.html'
    ? files[i].replace(/(href|src)="((?:app)\.(?:css|js))"/g, `$1="$2?v=${version}"`)
    : files[i]))
  write(path.join(SHARED, 'version.js'), `window.__mdpAssets && window.__mdpAssets(${JSON.stringify({ version, plugin })});\n`)
}

// theme.css and custom.css: the plugin's, from the newest conversation, so a
// file looks like the conversations do.
function look() {
  let best = null
  for (const name of fs.readdirSync(BASE, { withFileTypes: true })) {
    if (!name.isDirectory() || name.name.startsWith('_') || name.name.startsWith('f-')) continue
    try {
      const t = fs.statSync(path.join(BASE, name.name, 'theme.css')).mtimeMs
      if (!best || t > best.t) best = { t, dir: path.join(BASE, name.name) }
    } catch { /* no theme there */ }
  }
  const read = n => { try { return fs.readFileSync(path.join(best.dir, n), 'utf8') } catch { return '' } }
  if (!best) {
    let custom = ''
    try { custom = fs.readFileSync(path.join(BASE, 'custom.css'), 'utf8') } catch { /* none */ }
    return { theme: '', custom }
  }
  return { theme: read('theme.css'), custom: read('custom.css') }
}

const git = (cwd, ...args) => {
  const r = spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8' })
  return r.status === 0 ? r.stdout.trim() : null
}
const webUrl = remote => {
  const m = remote && /^(?:https?:\/\/(?:[^@/]+@)?|ssh:\/\/(?:[^@/]+@)?|[^@/]+@)([^/:]+)[/:](.+?)(?:\.git)?\/?$/.exec(remote.trim())
  return m ? `https://${m[1]}/${m[2]}` : null
}

/** A file's page folder and its URL. */
function pageOf(file) {
  const id = `f-${hashOf(file).toString(36)}`
  const dir = path.join(BASE, id)
  // the folder's stub page, which goes on to ../_assets/index.html?s=<id>:
  // macOS `open` drops a file:// URL's query, so open the stub, not the page
  return { id, dir, url: fileUrl(path.join(dir, 'index.html')) }
}

/** Writes the file's page: its folder's stub, look, and data.js. */
function writePage(file) {
  const { id, dir } = pageOf(file)
  syncShared()
  const { theme, custom } = look()
  const version = hashOf(`${theme}\0${custom}`).toString(36)
  const stub = `<!DOCTYPE html>\n<meta charset="UTF-8">\n<title>${path.basename(file)}</title>\n<script>location.replace('../_assets/index.html?s=${id}' + location.hash)</script>\n`
  for (const [name, text] of [['index.html', stub], ['theme.css', theme], ['custom.css', custom]]) {
    const p = path.join(dir, name)
    let old = null
    try { old = fs.readFileSync(p, 'utf8') } catch { /* new */ }
    if (old !== text) write(p, text)
  }
  writeData(file, version)
  return version
}

let lastData = ''
let meta = null
function writeData(file, version) {
  let md
  try { md = fs.readFileSync(file, 'utf8') } catch { return false }
  if (md.length > FILE_MAX) md = `> [!NOTE]\n> Only the first ${FILE_MAX} characters are shown.\n\n${md.slice(0, FILE_MAX)}`
  if (!meta) {
    const cwd = path.dirname(file)
    meta = {
      title: path.basename(file),
      workspace: cwd.startsWith(HOME + path.sep) ? `~${cwd.slice(HOME.length)}` : cwd,
      branch: git(cwd, 'symbolic-ref', '--short', '-q', 'HEAD'),
      repoUrl: webUrl(git(cwd, 'remote', 'get-url', 'origin')),
    }
  }
  const data = `window.__mdpData(${JSON.stringify({ version, mode: 'file', path: file, md, meta, home: HOME })});\n`
  if (data === lastData) return true
  write(path.join(pageOf(file).dir, 'data.js'), data)
  lastData = data
  return true
}

/** Keeps data.js in step with the file until it is gone or a day goes by unchanged. */
function watch(file, version) {
  const { dir } = pageOf(file)
  const pidFile = path.join(dir, 'watch.pid')
  write(pidFile, String(process.pid))
  let idle, gone = 0, timer
  const quit = () => {
    try { if (fs.readFileSync(pidFile, 'utf8') === String(process.pid)) fs.unlinkSync(pidFile) } catch { /* gone */ }
    process.exit(0)
  }
  const bump = () => { clearTimeout(idle); idle = setTimeout(quit, IDLE_MS) }
  const sync = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (writeData(file, version)) { gone = 0; bump() } else if (++gone > 20) quit()
    }, 50)
  }
  bump()
  // watch the folder: editors often replace the file rather than write into it
  fs.watch(path.dirname(file), (_, name) => { if (!name || name === path.basename(file)) sync() })
  setInterval(sync, 2000) // and poll, for folders whose events don't arrive (network drives)
  process.on('SIGTERM', quit)
}

function watching(file) {
  try {
    const pid = Number(fs.readFileSync(path.join(pageOf(file).dir, 'watch.pid'), 'utf8'))
    process.kill(pid, 0)
    return true
  } catch { return false }
}

function inHerdr() {
  return !!(process.env.HC_TERMINAL_SOCKET || process.env.HERDR_APP_HOME) && spawnSync('herdr-app', ['--version'], { stdio: 'ignore' }).error === undefined
}

/** Opens a page: a herdr-app web pane when inside herdr-app, else the browser. */
function open(url, { browser = false, down = false } = {}) {
  if (!browser && inHerdr()) {
    // beside you: the keyboard stays in the pane you ran it from
    const args = JSON.stringify({ direction: down ? 'down' : 'right', mod: '@web', props: { url }, focus: false })
    const r = spawnSync('herdr-app', ['do', 'pane.split', args], { encoding: 'utf8' })
    if (r.status === 0 && !/error|no mod/i.test(r.stdout + r.stderr)) return 'herdr'
  }
  const [cmd, ...args] = process.platform === 'darwin' ? ['open', url]
    : process.platform === 'win32' ? ['cmd', '/C', 'start', '', url]
    : ['xdg-open', url]
  spawn(cmd, args, { stdio: 'ignore', detached: true }).unref()
  return 'browser'
}

function main(argv) {
  const flags = new Set(argv.filter(a => a.startsWith('--')))
  flags.delete('--full') // gh markdown-preview's flag: the page is always full
  const rest = argv.filter(a => !a.startsWith('--'))
  const opts = { browser: flags.has('--browser'), down: flags.has('--down') }
  // piped text: kept as a file of its own, shown once
  if ((rest[0] === '-' || !rest.length) && !process.stdin.isTTY && !flags.has('--help')) {
    const text = fs.readFileSync(0, 'utf8')
    const file = path.join(BASE, '_stdin', `${new Date().toISOString().replace(/[:.]/g, '-')}.md`)
    write(file, text)
    writePage(file)
    console.log(flags.has('--no-open') ? pageOf(file).url : `opened in ${open(pageOf(file).url, opts)}: ${pageOf(file).url}`)
    return 0
  }
  if (!rest.length || flags.has('--help')) {
    console.log('usage: mdp <file.md> [--browser] [--no-open] [--fg] [--down]\n       ... | mdp [-]\n       mdp open <url|path> [--browser]\n       mdp url <file.md>')
    return rest.length ? 0 : 1
  }
  if (rest[0] === 'open' && rest[1]) {
    const target = /^[a-z][\w+.-]*:/i.test(rest[1]) ? rest[1] : fileUrl(path.resolve(rest[1]))
    console.log(`opened in ${open(target, opts)}: ${target}`)
    return 0
  }
  if (rest[0] === '__watch') { // the background watcher
    const file = rest[1]
    watch(file, writePage(file))
    return null
  }
  const url = rest[0] === 'url'
  const file = path.resolve(url ? rest[1] ?? '' : rest[0])
  if (!fs.existsSync(file)) { console.error(`mdp: no file ${file}`); return 1 }
  const version = writePage(file)
  const page = pageOf(file).url
  if (url) { console.log(page); return 0 }
  if (!flags.has('--no-open')) console.log(`opened in ${open(page, opts)}: ${page}`)
  else console.log(page)
  if (flags.has('--fg')) { watch(file, version); return null }
  if (!watching(file)) {
    spawn(process.execPath, [fileURLToPath(import.meta.url), '__watch', file], { stdio: 'ignore', detached: true }).unref()
  }
  return 0
}

const code = main(process.argv.slice(2))
if (code !== null) process.exitCode = code
