// The session store's status (session-status 6.1): taken from the fetched index, kept across `index` events (which carry none),
// and replaced by `status` events.
import { describe, expect, it } from 'vitest'
import type { SessionIndex } from '../../../shared/model'
import type { SessionStatus } from '../../../shared/status-protocol'
import { createSessionRoot } from './session'
import { SSE_NAMES, type Transport } from './transport'

const status = (fill: number, over: Partial<SessionStatus> = {}): SessionStatus => ({
  at: 1000, model: { id: 'claude-opus-5-5', name: 'Opus 5.5' },
  context: { tokens: 112000, window: 1000000, fill }, compact: { window: 300000, threshold: 267000, enabled: true },
  limits: [{ kind: 'five_hour', percentUsed: 62, readAt: 1000, share: 4.2 }], ...over,
})
const index = (st?: SessionStatus): SessionIndex => ({ id: 's', seq: 3, turns: [], files: [], turnCount: 0, ...(st ? { status: st } : {}) } as unknown as SessionIndex)

function fake(idx: SessionIndex) {
  let on: ((type: string, data: string, id?: string) => void) | undefined
  const t: Transport = {
    fetch: async path => (path === 'index' ? new Response(JSON.stringify(idx), { status: 200 }) : new Response('{}', { status: 404 })),
    events(_p, cb, onState) { on = cb; queueMicrotask(() => onState('live')); return () => { on = undefined } },
  }
  return { t, emit: (type: string, data: unknown) => on!(type, JSON.stringify(data), '4'), ready: () => !!on }
}
const until = async (f: () => boolean) => { for (let i = 0; i < 200 && !f(); i++) await new Promise(r => setTimeout(r, 2)); expect(f()).toBe(true) }

describe('session status in the store', () => {
  it('is subscribed to by EventSource transports', () => {
    expect(SSE_NAMES).toContain('status')
  })

  it('comes from the fetched index, survives an index event without one, and is replaced by a status event', async () => {
    const f = fake(index(status(41.9)))
    const s = createSessionRoot('s', { transport: f.t })
    await until(f.ready)
    expect(s.state.sessionStatus?.context.fill).toBe(41.9)
    f.emit('index', { ...index(), seq: 5, title: 'Renamed' })
    expect(s.state.index?.seq).toBe(5)
    expect(s.state.sessionStatus?.context.fill).toBe(41.9)
    expect((s.state.index as any)?.status).toBeUndefined()
    f.emit('status', status(47, { limits: [], cost: { usd: 1.234 } }))
    expect(s.state.sessionStatus?.context.fill).toBe(47)
    expect(s.state.sessionStatus?.limits).toEqual([])
    expect(s.state.sessionStatus?.cost?.usd).toBe(1.234)
    // the connection's state keeps its own field
    expect(s.state.status).toBe('live')
    s.close()
  })

  it('stays null for a session that never reported, until a status event arrives', async () => {
    const f = fake(index())
    const s = createSessionRoot('s', { transport: f.t })
    await until(f.ready)
    expect(s.state.sessionStatus).toBeNull()
    f.emit('status', status(10))
    expect(s.state.sessionStatus?.context.fill).toBe(10)
    s.close()
  })
})
