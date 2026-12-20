import { expect, test } from 'vitest'
import { NOTICE_COMPLETED, NOTICE_FAILED, NOTICE_SHELL, NOTICE_STOPPED } from './test-fixtures.ts'

// Each fixture is one whole <task-notification> block with the fields design D12 names.
const field = (s: string, name: string) => new RegExp(`<${name}>([\\s\\S]*?)</${name}>`).exec(s)?.[1]

test('four captured task notifications: the agent id, the status and the text are where D12 says', () => {
  for (const n of [NOTICE_COMPLETED, NOTICE_STOPPED, NOTICE_FAILED, NOTICE_SHELL]) {
    expect(n.startsWith('<task-notification>\n')).toBe(true)
    expect(n.endsWith('</task-notification>')).toBe(true)
    expect(field(n, 'task-id')).toMatch(/^[a-z0-9]+$/)
  }
  expect([NOTICE_COMPLETED, NOTICE_STOPPED, NOTICE_FAILED, NOTICE_SHELL].map(n => field(n, 'status'))).toEqual(['completed', 'killed', 'failed', 'completed'])
  expect(field(NOTICE_COMPLETED, 'result')).toBe('BG-FINISHED')
  expect(field(NOTICE_COMPLETED, 'summary')).toBe('Agent "bg long" finished')
  expect(field(NOTICE_STOPPED, 'summary')).toBe('Agent "bg stop probe" was stopped by Claude')
  expect(field(NOTICE_STOPPED, 'result')).toBeUndefined()
  expect(field(NOTICE_FAILED, 'summary')).toMatch(/^Agent "bg fail probe" failed: .*model_not_found/)
  expect(field(NOTICE_SHELL, 'summary')).toMatch(/^Background command ".*" completed \(exit code 0\)$/)
  expect(field(NOTICE_SHELL, 'note')).toBeUndefined()
})
