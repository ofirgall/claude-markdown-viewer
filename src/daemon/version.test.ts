import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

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
