// @vitest-environment jsdom
// The review's session hooks (change-review 7.2): the `worktree` event reaches subscribers, the protocol is kept from the
// fetched index (the index events carry none), and canReview() follows its minor.
import { describe, expect, it } from 'vitest'
import type { SessionIndex } from '../../../shared/model'
import { CHANGES_MINOR, PROTOCOL } from '../../../shared/ask-protocol'
import { createSessionRoot } from './session'
import type { Transport } from './transport'
import { canReview } from '../review/state'

const index = (minor?: number): SessionIndex =>
  ({ id: 's', seq: 3, turns: [], files: [], turnCount: 0, ...(minor !== undefined ? { protocol: { major: PROTOCOL.major, minor } } : {}) } as unknown as SessionIndex)

function fake(idx: SessionIndex) {
  let on: ((type: string, data: string, id?: string) => void) | undefined
  const t: Transport = {
    fetch: async path => (path === 'index' ? new Response(JSON.stringify(idx), { status: 200 }) : new Response('{}', { status: 404 })),
    events(_p, cb, onState) { on = cb; queueMicrotask(() => onState('live')); return () => { on = undefined } },
  }
  return { t, emit: (type: string, data: unknown) => on!(type, JSON.stringify(data), '4'), ready: () => !!on }
}
const until = async (f: () => boolean) => { for (let i = 0; i < 200 && !f(); i++) await new Promise(r => setTimeout(r, 2)); expect(f()).toBe(true) }

describe('review hooks on the session', () => {
  it('delivers worktree events and keeps the protocol across index events', async () => {
    const f = fake(index(CHANGES_MINOR))
    const s = createSessionRoot('s', { transport: f.t })
    await until(f.ready)
    let hits = 0
    const off = s.onWorktree(() => hits++)
    f.emit('worktree', {})
    expect(hits).toBe(1)
    expect(canReview(s.state)).toBe(true)
    f.emit('index', { ...index(), seq: 5 }) // an index event names no protocol
    expect(canReview(s.state)).toBe(true)
    off()
    f.emit('worktree', {})
    expect(hits).toBe(1)
    s.close()
  })

  it('canReview is false for minor 0, a daemon that names no protocol, and another major', () => {
    expect(canReview({ protocol: { major: PROTOCOL.major, minor: 0 } })).toBe(false)
    expect(canReview({ protocol: null })).toBe(false)
    expect(canReview({ protocol: { major: PROTOCOL.major + 1, minor: 9 } })).toBe(false)
    expect(canReview({ protocol: { major: PROTOCOL.major, minor: CHANGES_MINOR } })).toBe(true)
  })
})
