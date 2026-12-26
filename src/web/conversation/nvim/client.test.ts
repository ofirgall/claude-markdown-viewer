import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { NvimState } from '../../../shared/nvim-protocol'
import { createClient, type Gone } from './client'

const state = (rev: number, o: Partial<NvimState> = {}): NvimState => ({
  rev, text: '', cursor: 0, selection: null, mode: 'insert', blocking: false, pending: '', recording: '', rows: [], scroll: { top: 0, total: 1 },
  at: null, cmdline: null, messages: [], floats: [], alt: { normal: [], insert: [], visual: [] }, ...o,
})
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })

/** a daemon whose answers the test gives one at a time */
function setup(o: { text?: string; online?: () => boolean } = {}) {
  const calls: { path: string; body: any; init: RequestInit; answer: (status: number, body: unknown) => Promise<void>; fail: () => Promise<void> }[] = []
  const transport = {
    fetch: (path: string, init: RequestInit = {}) => new Promise<Response>((res, rej) => {
      const flush = () => vi.advanceTimersByTimeAsync(0).then(() => {})
      calls.push({ path, init, body: init.body ? JSON.parse(String(init.body)) : undefined, answer: (s, b) => { res(json(s, b)); return flush() }, fail: () => { rej(new TypeError('offline')); return flush() } })
    }),
  }
  const seen = { states: [] as number[], status: [] as string[], leave: 0, write: 0, gone: [] as Gone[], saved: [] as unknown[], lost: [] as string[] }
  const client = createClient({
    transport, start: { cols: 80, maxRows: 10, text: o.text ?? '', page: 'page-test' },
    hooks: {
      state: s => seen.states.push(s.rev), status: s => seen.status.push(s), leave: () => { seen.leave++ }, write: () => { seen.write++ },
      gone: g => seen.gone.push(g), saved: s => seen.saved.push(s), lost: x => seen.lost.push(x), online: o.online,
    },
  })
  const started = (s: Partial<NvimState> = {}) => calls[0]!.answer(201, { id: 'a', state: state(1, { text: o.text ?? '', cursor: (o.text ?? '').length, ...s }) })
  const reply = (rev: number, s: Partial<NvimState> = {}, more: object = {}) => calls.at(-1)!.answer(200, { seq: calls.at(-1)!.body.seq, state: state(rev, s), ...more })
  return { client, calls, seen, started, reply }
}
const key = (keys: string) => ({ t: 'key' as const, keys })

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

describe('nvim client', () => {
  it('holds keys typed before nvim is ready and sends them in order, merged', async () => {
    const t = setup()
    t.client.push({ t: 'enter' })
    for (const c of 'hello') t.client.push(key(c))
    expect(t.calls).toHaveLength(1)
    await t.started()
    expect(t.calls[1]!.path).toBe('nvim/a/input')
    expect(t.calls[1]!.body).toEqual({ seq: 1, items: [{ t: 'enter' }, key('hello')] })
  })

  it('keeps one request in flight and batches what comes meanwhile', async () => {
    const t = setup()
    await t.started()
    t.client.push(key('a'))
    for (const c of 'bcd') t.client.push(key(c))
    t.client.push({ t: 'paste', text: 'P' })
    t.client.push(key('e'))
    expect(t.calls).toHaveLength(2)
    await t.reply(2)
    expect(t.calls[2]!.body).toEqual({ seq: 2, items: [key('bcd'), { t: 'paste', text: 'P' }, key('e')] })
  })

  it('draws the highest rev, whichever way it came', async () => {
    const t = setup()
    await t.started()
    t.client.push(key('a'))
    t.client.event({ id: 'a', type: 'state', state: state(5) })
    t.client.event({ id: 'other', type: 'state', state: state(9) })
    await t.reply(3)
    t.client.event({ id: 'a', type: 'state', state: state(4) })
    expect(t.seen.states).toEqual([1, 5])
  })

  it('sends the same seq again after a network error', async () => {
    const t = setup()
    await t.started()
    t.client.push(key('a'))
    await t.calls[1]!.fail()
    t.client.push(key('b'))
    await vi.advanceTimersByTimeAsync(5000)
    expect(t.calls[2]!.body).toEqual(t.calls[1]!.body)
    await t.reply(2)
    expect(t.calls[3]!.body).toEqual({ seq: 2, items: [key('b')] })
    expect(t.seen.status).not.toContain('stuck') // the network, not nvim
  })

  it('settles once everything typed is answered, and is synchronous when nothing is out', async () => {
    const t = setup()
    await t.started()
    expect(t.client.settle()).toBeUndefined()
    t.client.push(key('a'))
    t.client.push(key('b'))
    let done = false
    void t.client.settle()!.then(() => { done = true })
    await t.reply(2)
    expect(done).toBe(false)
    await t.reply(3)
    expect(done).toBe(true)
  })

  it('reports no answer for 2 s as stuck, but not while nvim waits for a key or offline', async () => {
    const t = setup()
    await t.started()
    t.client.push(key('a'))
    await vi.advanceTimersByTimeAsync(2000)
    expect(t.seen.status).toEqual(['on', 'stuck'])
    await t.reply(2, { blocking: true })
    expect(t.seen.status).toEqual(['on', 'stuck', 'on'])
    t.client.push(key('b'))
    await vi.advanceTimersByTimeAsync(10_000)
    expect(t.seen.status).toHaveLength(3)
    let online = false
    const u = setup({ online: () => online })
    await u.started()
    u.client.push(key('a'))
    await vi.advanceTimersByTimeAsync(10_000)
    expect(u.seen.status).toEqual(['on'])
    online = true
    await vi.advanceTimersByTimeAsync(2000)
    expect(u.seen.status).toEqual(['on', 'stuck'])
  })

  it('keeps what was typed in insert mode when nvim is killed', async () => {
    const t = setup({ text: 'one ' })
    await t.started()
    t.client.push(key('tw'))
    t.client.push(key('o<lt>x<BS><CR>'))
    t.client.push({ t: 'paste', text: 'p' })
    t.client.push(key('<Esc>dd'))
    t.client.event({ id: 'a', type: 'exit', left: false, message: 'nvim exited (SIGKILL)' })
    expect(t.seen.gone).toEqual([]) // the answer in flight comes first
    await t.calls[1]!.answer(410, { left: false, message: 'nvim exited (SIGKILL)' })
    expect(t.seen.gone[0]!.text).toBe('one two<\np')
    expect(t.client.settle()).toBeUndefined()
  })

  it('keeps what was typed when nvim never starts', async () => {
    const t = setup({ text: 'a ' })
    t.client.push({ t: 'enter' })
    t.client.push(key('b'))
    await t.calls[0]!.answer(422, { error: 'command_not_found', message: 'nvim-x: not found' })
    expect(t.seen.gone[0]).toMatchObject({ left: false, message: 'nvim-x: not found', text: 'a b' })
  })

  it('after :qa takes the text nvim left with', async () => {
    const t = setup()
    await t.started({ mode: 'normal' })
    t.client.push(key(':qa<CR>'))
    t.client.event({ id: 'a', type: 'exit', left: true, message: 'nvim was quit' })
    await t.reply(2, { text: 'kept' }, { leave: true })
    expect(t.seen.leave).toBe(1)
    expect(t.seen.gone[0]).toMatchObject({ left: true, text: 'kept' })
  })

  it('sends what is left with a draft write that outlives the page', async () => {
    const t = setup()
    await t.started()
    t.client.push(key('a'))
    t.client.push(key('b'))
    expect(t.client.save({ base: 3 })).toBe(true)
    const last = t.calls.at(-1)!
    expect(last.init.keepalive).toBe(true)
    expect(last.body).toEqual({ seq: 2, items: [key('b')], save: { base: 3 } })
    t.client.push({ t: 'paste', text: 'x'.repeat(70_000) })
    expect(t.client.save({ base: 3 })).toBe(false)
  })

  it('is not settled until the closing save is answered: what waits must not write the older text', async () => {
    const t = setup()
    await t.started()
    t.client.push(key('a'))
    t.client.push(key('b'))
    const settled = vi.fn()
    void Promise.resolve(t.client.settle()).then(settled)
    expect(t.client.save({ base: 3 })).toBe(true)
    const [first, save] = t.calls.slice(1)
    await first!.answer(200, { seq: 1, state: state(2, { text: 'a', cursor: 1 }) })
    expect(settled).not.toHaveBeenCalled()
    await save!.answer(200, { seq: 2, state: state(3, { text: 'ab', cursor: 2 }), saved: { rev: 4 } })
    expect(settled).toHaveBeenCalled()
    expect(t.client.state()!.text).toBe('ab')
    expect(t.seen.saved).toEqual([{ rev: 4 }])
    // a page that came back goes on
    t.client.push(key('c'))
    expect(t.calls.at(-1)!.body).toEqual({ seq: 3, items: [key('c')] })
  })

  it('hands its own text over when the closing save finds nvim gone', async () => {
    const t = setup({ text: 'a' })
    await t.started()
    t.client.push(key('b'))
    t.client.push(key('c'))
    t.client.save({ base: 1 })
    await t.calls.at(-1)!.answer(410, { left: false, message: 'nvim exited' })
    expect(t.seen.lost).toEqual(['abc'])
    expect(t.seen.gone).toHaveLength(1)
  })

  it('ends its nvim when disposed, also one still starting', async () => {
    const t = setup()
    t.client.dispose()
    await t.started()
    expect(t.calls[1]).toMatchObject({ path: 'nvim/a', init: { method: 'DELETE' } })
  })
})
