// Images found after a turn was shown (terminal-prompt-images D8): the turn is refetched, also when a `live` event, which carries no
// attachments, overtakes the refetch.
import { describe, expect, it } from 'vitest'
import type { SessionIndex, Turn } from '../../../shared/model'
import { createSessionRoot } from './session'
import type { Transport } from './transport'

const img = { id: 'a'.repeat(32), name: 'Image #1', kind: 'image' as const, mediaType: 'image/png', size: 1, mark: 1 }
const index = (rev: number, attachments?: number): SessionIndex => ({
  id: 's', seq: rev, turnCount: 1, files: [], title: 'T', meta: null, options: {},
  turns: [{ n: 1, rev, sealed: false, prompt: '[Image #1]', ...(attachments ? { attachments } : {}), failed: false, counts: { code: 0, diagrams: 0 }, items: 1 }],
} as unknown as SessionIndex)
const turn = (rev: number, images: boolean, ...md: string[]): Turn =>
  ({ n: 1, rev, sealed: false, prompt: '[Image #1]', ...(images ? { attachments: [img] } : {}), failed: false, items: md.map(m => ({ kind: 'text', md: m })) })

function fake() {
  let on: ((type: string, data: string, id?: string) => void) | undefined
  const pending: ((t: Turn) => void)[] = []
  const t: Transport = {
    fetch: async path => path === 'index'
      ? new Response(JSON.stringify(index(1)))
      : new Promise<Response>(r => pending.push(v => r(new Response(JSON.stringify(v))))),
    events(_p, cb, onState) { on = cb; queueMicrotask(() => onState('live')); return () => { on = undefined } },
  }
  return { t, pending, emit: (type: string, data: unknown) => on!(type, JSON.stringify(data), '1'), ready: () => !!on }
}
const until = async (f: () => boolean) => { for (let i = 0; i < 200 && !f(); i++) await new Promise(r => setTimeout(r, 2)); expect(f()).toBe(true) }
const rec = (s: ReturnType<typeof createSessionRoot>) => { const r = s.state.turns[1]; return r?.state === 'data' ? r : undefined }

describe('images found later', () => {
  it('a live event that overtakes the refetch still leaves the turn with its images', async () => {
    const f = fake()
    const s = createSessionRoot('s', { transport: f.t })
    await until(() => f.ready() && f.pending.length === 1)
    f.pending.shift()!(turn(1, false, 'a'))
    await until(() => !!rec(s))

    f.emit('index', index(2, 1)) // the images: the count alone makes the page refetch
    await until(() => f.pending.length === 1)
    f.emit('live', { n: 1, rev: 3, fromItem: 1, items: [{ kind: 'text', md: 'b' }] })
    f.pending.shift()!(turn(2, true, 'a')) // answered before that push: older than what the page has
    await until(() => f.pending.length === 1)
    expect(rec(s)!.turn.attachments).toBeUndefined()
    f.pending.shift()!(turn(3, true, 'a', 'b'))
    await until(() => !!rec(s)?.turn.attachments)
    expect(rec(s)!.turn.items).toHaveLength(2)
    expect(f.pending).toHaveLength(0)
    s.close()
  })
})
