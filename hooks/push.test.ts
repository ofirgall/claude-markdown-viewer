import { describe, expect, it } from 'vitest'
import { createPusher, createThrottle, emptyAcked, hashMsg, mirror, planPush, withDraft, type Msg, type PostResult, type PushBody } from './push'

const u = (text: string): Msg => ({ role: 'user', text, toolUses: [] })
const a = (text: string, toolUses: Msg['toolUses'] = []): Msg => ({ role: 'assistant', text, toolUses })
const tool = (id: string, done = false): Msg['toolUses'][number] =>
  done ? { tool_use_id: id, tool: 'Bash', input: { command: 'ls' }, text: 'ok' } : { tool_use_id: id, tool: 'Bash', input: { command: 'ls' } }

const ackAll = (msgs: Msg[], seq = 1) => {
  const p = planPush(emptyAcked(), { session: 's', messages: msgs })
  return { ...p.next, seq }
}

describe('planPush', () => {
  it('first push sends everything from 0', () => {
    const msgs = [u('hi'), a('yo')]
    const p = planPush(emptyAcked(), { session: 's', messages: msgs, meta: { t: 1 }, options: { theme: 'x' }, ended: true, version: '1' })
    expect(p.empty).toBe(false)
    expect(p.body).toMatchObject({ session: 's', base: 0, from: 0, meta: { t: 1 }, options: { theme: 'x' }, version: '1', ended: true })
    expect(p.body.messages).toHaveLength(2)
    expect(p.next.hashes).toHaveLength(2)
  })

  it('appended messages go as the tail only', () => {
    const msgs = [u('1'), a('a'), u('2'), a('b')]
    const acked = ackAll(msgs)
    const more = [...msgs, u('3'), a('c')]
    const p = planPush(acked, { session: 's', messages: more })
    expect(p.body.from).toBe(4)
    expect(p.body.base).toBe(1)
    expect(p.body.messages).toHaveLength(2)
  })

  it('a changed in-flight tool call is found within the window', () => {
    const msgs = [u('1'), a('a', [tool('t')])]
    const acked = ackAll(msgs)
    const done = [u('1'), a('a', [tool('t', true)]), u('r')]
    const p = planPush(acked, { session: 's', messages: done })
    expect(p.body.from).toBe(1)
    expect(p.body.messages).toHaveLength(2)
  })

  it('nothing changed: empty; meta and options only when they changed', () => {
    const msgs = [u('1'), a('a')]
    const first = planPush(emptyAcked(), { session: 's', messages: msgs, meta: { t: 1 }, options: { o: 1 } })
    const acked = { ...first.next, seq: 3 }
    expect(planPush(acked, { session: 's', messages: msgs, meta: { t: 1 }, options: { o: 1 } }).empty).toBe(true)
    const m = planPush(acked, { session: 's', messages: msgs, meta: { t: 2 }, options: { o: 1 } })
    expect(m.empty).toBe(false)
    expect(m.body.meta).toEqual({ t: 2 })
    expect(m.body.options).toBeUndefined()
    expect(m.body.messages).toEqual([])
    expect(m.body.from).toBe(2)
  })

  it('seals once with ended', () => {
    const msgs = [u('1'), a('a')]
    const acked = ackAll(msgs)
    const p = planPush(acked, { session: 's', messages: msgs, ended: true })
    expect(p.empty).toBe(false)
    expect(p.body.ended).toBe(true)
    expect(planPush({ ...p.next, seq: 2 }, { session: 's', messages: msgs, ended: true }).empty).toBe(true)
    // the turn grows again: the next seal is sent again
    const grown = [...msgs, a('more')]
    expect(planPush({ ...p.next, seq: 2 }, { session: 's', messages: grown, ended: true }).body.ended).toBe(true)
  })

  it('a change before the last turn goes as from 0', () => {
    const msgs = [u('1'), a('a'), u('2'), a('b')]
    const acked = ackAll(msgs)
    expect(acked.liveStart).toBe(2)
    // compaction rewrote the first messages and shrank the list
    const p = planPush(acked, { session: 's', messages: [u('summary'), u('2'), a('b')] })
    expect(p.body.from).toBe(0)
    expect(p.body.messages).toHaveLength(3)
  })

  it('rehashes everything when the count shrank, and sends a pure truncation', () => {
    const msgs = [u('1'), a('a'), u('2'), a('b'), a('c'), a('d')]
    const acked = ackAll(msgs)
    const p = planPush(acked, { session: 's', messages: msgs.slice(0, 5) })
    expect(p.body.from).toBe(5)
    expect(p.body.messages).toEqual([])
    expect(p.next.hashes).toHaveLength(5)
  })

  it('does not rehash messages before the window', () => {
    const msgs = [u('1'), a('a'), u('2'), a('b'), a('c')]
    const acked = ackAll(msgs)
    // an old message changed behind the window: not noticed (by design), only the tail is sent
    const edited = [u('CHANGED'), ...msgs.slice(1), a('d')]
    const p = planPush(acked, { session: 's', messages: edited })
    expect(p.body.from).toBe(5)
    expect(p.next.hashes[0]).toBe(acked.hashes[0])
  })

  it('full resends everything', () => {
    const msgs = [u('1'), a('a')]
    const p = planPush(ackAll(msgs), { session: 's', messages: msgs, full: true })
    expect(p.body.from).toBe(0)
    expect(p.body.messages).toHaveLength(2)
  })

  it('mirror drops unknown fields and hashes stably', () => {
    const raw = { role: 'assistant' as const, text: 'x', uuid: 'zzz', toolUses: [{ ...tool('t', true), extra: 1 }] }
    const m = mirror(raw as never)
    expect(JSON.stringify(m)).not.toContain('zzz')
    expect(JSON.stringify(m)).not.toContain('extra')
    expect(hashMsg(m)).toBe(hashMsg(mirror(raw as never)))
    expect(hashMsg(m)).not.toBe(hashMsg(a('x')))
  })
})

function harness(over: Partial<{ post: (b: PushBody) => Promise<PostResult>; agent: () => string | undefined }> = {}) {
  let messages: Msg[] = [u('1'), a('a')]
  let seq = 0
  const posts: PushBody[] = []
  const logs: string[] = []
  let ensured = 0
  const deps = {
    session: async () => 's',
    messages: async () => messages,
    meta: async () => ({ title: 't' }),
    options: () => ({ theme: 'x' }),
    version: () => '1.0.0',
    agent: over.agent,
    post: over.post ?? (async b => { posts.push(b); return { status: 200, seq: ++seq } }),
    reensure: async () => { ensured++ },
    log: (l: string) => logs.push(l),
  }
  const p = createPusher()
  const pusher = { request: (o?: { ended?: boolean }) => p.request(deps, o), get acked() { return p.acked } }
  return { pusher, posts, logs, set: (m: Msg[]) => { messages = m }, ensured: () => ensured }
}

describe('createPusher', () => {
  it('puts the session\'s agent key on the push body, and nothing without one', async () => {
    const withKey = harness({ agent: () => 'app:T' })
    await withKey.pusher.request()
    expect(withKey.posts[0]!.agent).toBe('app:T')
    const without = harness()
    await without.pusher.request()
    expect('agent' in without.posts[0]!).toBe(false)
  })

  it('pushes, acknowledges, then sends only the tail', async () => {
    const h = harness()
    await h.pusher.request()
    expect(h.posts[0]!.from).toBe(0)
    h.set([u('1'), a('a'), u('2'), a('b')])
    await h.pusher.request()
    expect(h.posts[1]).toMatchObject({ from: 2, base: 1 })
    expect(h.posts[1]!.meta).toBeUndefined()
    expect(h.posts[1]!.options).toBeUndefined()
    await h.pusher.request()
    expect(h.posts).toHaveLength(2)
  })

  it('coalesces: one in flight, one more after, latest wins', async () => {
    let release!: () => void
    const gate = new Promise<void>(r => { release = r })
    const bodies: PushBody[] = []
    let seq = 0
    const h = harness({
      post: async b => {
        bodies.push(b)
        if (bodies.length === 1) await gate
        return { status: 200, seq: ++seq }
      },
    })
    const p1 = h.pusher.request()
    await Promise.resolve(); await Promise.resolve(); await Promise.resolve()
    h.set([u('1'), a('a'), u('2')])
    const p2 = h.pusher.request()
    h.set([u('1'), a('a'), u('2'), a('b')])
    const p3 = h.pusher.request()
    expect(bodies).toHaveLength(1)
    release()
    await Promise.all([p1, p2, p3])
    expect(bodies).toHaveLength(2)
    expect(bodies[1]!.messages).toHaveLength(2)
  })

  it('a 409 resends from 0 once', async () => {
    const bodies: PushBody[] = []
    let n = 0
    const h = harness({
      post: async b => {
        bodies.push(b)
        return ++n === 1 ? { status: 409 } : { status: 200, seq: 7 }
      },
    })
    await h.pusher.request()
    expect(bodies.map(b => b.from)).toEqual([0, 0])
    expect(h.pusher.acked.seq).toBe(7)
  })

  it('a 409 on a tail push resends everything', async () => {
    const bodies: PushBody[] = []
    const h = harness({
      post: async b => {
        bodies.push(b)
        return bodies.length === 2 ? { status: 409 } : { status: 200, seq: bodies.length }
      },
    })
    await h.pusher.request()
    h.set([u('1'), a('a'), u('2'), a('b')])
    await h.pusher.request()
    expect(bodies.map(b => b.from)).toEqual([0, 2, 0])
    expect(bodies[2]!.messages).toHaveLength(4)
  })

  it('a connection failure re-ensures once and retries, then gives up and logs', async () => {
    let calls = 0
    const h = harness({ post: async () => { calls++; throw new Error('ECONNREFUSED') } })
    await h.pusher.request()
    expect(calls).toBe(2)
    expect(h.ensured()).toBe(1)
    expect(h.logs.some(l => l.includes('ECONNREFUSED'))).toBe(true)
    // the next hook tries again, from the same unacknowledged state
    await h.pusher.request()
    expect(calls).toBe(4)
  })

  it('recovers when the retry after ensure succeeds', async () => {
    let calls = 0
    const bodies: PushBody[] = []
    const h = harness({
      post: async b => {
        if (calls++ === 0) throw new Error('down')
        bodies.push(b)
        return { status: 200, seq: 1 }
      },
    })
    await h.pusher.request()
    expect(bodies).toHaveLength(1)
    expect(h.pusher.acked.seq).toBe(1)
  })
})

describe('withDraft', () => {
  const draft = (text: string) => ({ turnId: 't', block: 0, text })
  it('appends the streaming block as an assistant message', () => {
    expect(withDraft([u('hi')], draft('wri'))).toEqual([u('hi'), a('wri')])
  })
  it('keeps the earlier recorded blocks and adds the streaming one after them', () => {
    // the engine records a block when the next starts: an empty thinking message, then text before a tool
    const msgs = [u('hi'), a(''), a('first block')]
    expect(withDraft(msgs, draft('second'))).toEqual([...msgs, a('second')])
  })
  it('drops it once the transcript already holds the same text', () => {
    const msgs = [u('hi'), a('wrote')]
    expect(withDraft(msgs, draft('wrote'))).toBe(msgs)
  })
  it('ignores empty text and no draft', () => {
    const msgs = [u('hi')]
    expect(withDraft(msgs, draft(''))).toBe(msgs)
    expect(withDraft(msgs, undefined)).toBe(msgs)
  })
  it('a draft replaces itself in the diff when the real message lands', () => {
    const acked = ackAll(withDraft([u('hi')], draft('wri')) as Msg[])
    const p = planPush(acked, { session: 's', messages: [u('hi'), a('written')] })
    expect(p.body.from).toBe(1)
    expect(p.body.messages).toEqual([a('written')])
  })
})

describe('createThrottle', () => {
  const fake = () => {
    let t = 0
    const timers: { at: number; f: () => void; dead: boolean }[] = []
    return {
      now: () => t,
      after: (f: () => void, ms: number) => { const x = { at: t + ms, f, dead: false }; timers.push(x); return () => { x.dead = true } },
      advance(ms: number) {
        const end = t + ms
        for (;;) {
          const n = timers.filter(x => !x.dead && x.at <= end).sort((p, q) => p.at - q.at)[0]
          if (!n) break
          t = n.at; n.dead = true; n.f()
        }
        t = end
      },
    }
  }
  it('fires at once, then once more at the end of the window', () => {
    const c = fake(); let n = 0
    const th = createThrottle(() => { n++ }, 400, c)
    th.poke(); expect(n).toBe(1)
    c.advance(100); th.poke(); th.poke(); expect(n).toBe(1)
    c.advance(299); expect(n).toBe(1)
    c.advance(1); expect(n).toBe(2)
    c.advance(1000); expect(n).toBe(2)
  })
  it('a poke after a quiet window fires at once', () => {
    const c = fake(); let n = 0
    const th = createThrottle(() => { n++ }, 400, c)
    th.poke(); c.advance(500); th.poke(); expect(n).toBe(2)
  })
  it('cancel drops the trailing fire', () => {
    const c = fake(); let n = 0
    const th = createThrottle(() => { n++ }, 400, c)
    th.poke(); th.poke(); th.cancel(); c.advance(1000); expect(n).toBe(1)
  })
})

describe('seal on leave', () => {
  it('an ended push for the old id goes out before the new id is bound', async () => {
    let id = 'old'
    const posts: { session: string; ended?: boolean }[] = []
    const deps = (msgs: Msg[]) => ({
      session: async () => id,
      messages: async () => msgs,
      meta: async () => undefined,
      options: () => ({}),
      version: () => '1',
      post: async (b: PushBody): Promise<PostResult> => { posts.push({ session: b.session, ended: b.ended }); return { status: 200, seq: posts.length } },
      reensure: async () => {},
      log: () => {},
    })
    const p = createPusher()
    await p.request(deps([u('hi')]))
    await p.request(deps([u('hi')]), { ended: true })
    id = 'new'; p.reset()
    await p.request(deps([u('yo')]))
    expect(posts.map(x => [x.session, !!x.ended])).toEqual([['old', false], ['old', true], ['new', false]])
  })
})
