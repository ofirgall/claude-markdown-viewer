import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'
import { AGENTS_MINOR, CHANGES_MINOR, NVIM_MINOR, PROTOCOL, STATUS_MINOR } from '../shared/ask-protocol.ts'

// The daemon stamps itself with .claude-plugin/plugin.json's version (main.ts), and --ensure replaces an older daemon by
// comparing it. The other places that name a version must say the same.
const root = path.resolve(import.meta.dirname, '..', '..')
const json = (f: string) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'))

test('plugin.json, marketplace.json and package.json carry one version', () => {
  const v = json('.claude-plugin/plugin.json').version
  expect(v).toMatch(/^\d+\.\d+\.\d+$/)
  expect(json('package.json').version).toBe(v)
  expect(json('.claude-plugin/marketplace.json').plugins[0].version).toBe(v)
})

// The data protocol is additions-only within a major version. Minor 1: composer-controls (controls, Stop, commands, paths). Minor 2: prompt-attachments (uploads, Turn.attachments). Minor 3: change-review (change routes, Call.change, `worktree`). Minor 4: session-status (`status` on the index, the `status` event). Minor 5: subagent-view (`agents` on the index, the agent routes and events, `Call.agent`). Minor 6: terminal-prompt-images (`Attachment.mark`). Minor 7: composer-nvim (the nvim routes and event, `vim` on the index).
test('the data protocol is 1.7', () => {
  expect(PROTOCOL).toEqual({ major: 1, minor: 7 })
  expect(AGENTS_MINOR).toBe(5)
  expect(CHANGES_MINOR).toBe(3)
  expect(STATUS_MINOR).toBe(4)
  expect(NVIM_MINOR).toBe(7)
  expect(PROTOCOL.minor).toBeGreaterThanOrEqual(CHANGES_MINOR)
})
