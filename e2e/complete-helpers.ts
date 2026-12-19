// Shared by the autocomplete specs (composer-controls 14–16): a scratch git workspace and a command catalogue.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import type { CommandEntry } from '../src/shared/controls-protocol'

export const COMMANDS: CommandEntry[] = [
  { name: 'clear', description: 'Clear the conversation history and free up context', source: 'builtin' },
  { name: 'compact', description: 'Clear the conversation but keep a summary in context', source: 'builtin' },
  { name: 'config', description: 'Open the config panel', source: 'builtin' },
  { name: 'context', description: 'Show the current context usage', source: 'builtin' },
  { name: 'cost', description: 'Show the total cost and duration of the session', source: 'builtin' },
  { name: 'effort', description: 'Set the effort level for the model', source: 'builtin' },
  { name: 'help', description: 'Show help and available commands', source: 'builtin' },
  { name: 'model', description: 'Set the AI model for Claude Code', source: 'builtin' },
  { name: 'opsx:propose', description: 'Propose a new change with all artifacts', source: 'plugin', plugin: 'opsx' },
  { name: 'opsx:apply', description: 'Implement tasks from an OpenSpec change', source: 'plugin', plugin: 'opsx' },
  { name: 'review-pr', description: 'Review a pull request', source: 'user' },
  { name: 'github:search', description: 'Search GitHub', source: 'mcp' },
]

/** Files of the scratch workspace (relative); `dist/` is ignored by git. */
export const FILES = [
  'README.md',
  'src/web/conversation/Composer.tsx',
  'src/web/conversation/draft.ts',
  'config/mapping.ts',
  'docs/guide.md',
  'docs/My Notes.md',
  'notes/plan.md',
]

/** A git work tree with FILES (some committed, one untracked) and an ignored `dist/`. */
export function makeWorkspace(base: string): string {
  const ws = path.join(base, 'ws')
  for (const f of [...FILES, 'dist/bundle.js']) {
    fs.mkdirSync(path.dirname(path.join(ws, f)), { recursive: true })
    fs.writeFileSync(path.join(ws, f), `# ${f}\n`)
  }
  fs.writeFileSync(path.join(ws, '.gitignore'), 'dist/\n')
  const git = (...a: string[]) => execFileSync('git', ['-C', ws, ...a], { stdio: 'ignore', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' } })
  git('init', '-q')
  git('add', '.gitignore', 'README.md', 'src', 'config', 'docs')
  git('-c', 'user.email=t@example.com', '-c', 'user.name=t', 'commit', '-q', '-m', 'init')
  return fs.realpathSync(ws)
}
