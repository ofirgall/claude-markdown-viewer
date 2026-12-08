import { expect, test } from 'vitest'
import type { Turn } from './model'

test('model types compile and a turn is plain data', () => {
  const t: Turn = { n: 1, rev: 0, sealed: false, prompt: 'hi', items: [{ kind: 'text', md: 'ok' }], failed: false }
  expect(JSON.parse(JSON.stringify(t))).toEqual(t)
})
