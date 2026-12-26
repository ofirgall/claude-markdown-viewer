import { describe, expect, it } from 'vitest'
import { createEditResults, createLinks, createPusher, createThrottle, emptyAcked, hashMsg, mirror, planPush, withDraft, type Acked, type MirrorCtx, type Msg, type PostResult, type PushBody } from './push'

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

describe('agent links in mirror (subagent-view D2)', () => {
  const agentCall = (id: string, tool = 'Agent', agentId?: string) => ({ tool_use_id: id, tool, input: { description: 'd' } as Record<string, unknown>, ...(agentId ? { agentId } : {}) })
  const asst = (uses: ReturnType<typeof agentCall>[]) => ({ role: 'assistant' as const, text: '', toolUses: uses })

  it('a main Agent tool use takes its agent from the spawn map, whatever the transcript says', () => {
    const links = createLinks()
    links.spawn('toolu_1', 'agent-1')
    expect(mirror(asst([agentCall('toolu_1')]), links).toolUses[0]!.agentId).toBe('agent-1')
    expect(mirror(asst([agentCall('toolu_1', 'Agent', 'engine-field')]), links).toolUses[0]!.agentId).toBe('agent-1') // the map wins
  })

  it('a nested Agent call, whose transcript carries no agentId, is linked from the map', () => {
    const links = createLinks()
    // the agent.spawn hook saw it with parentAgentId set; the agent's own transcript has the tool use without the field
    links.spawn('toolu_inner', 'inner-1')
    const inner = mirror(asst([agentCall('toolu_inner')]), links)
    expect(inner.toolUses[0]).toMatchObject({ tool_use_id: 'toolu_inner', tool: 'Agent', agentId: 'inner-1' })
  })

  it('a SendMessage that resumed an agent carries it (the resume spawn names the SendMessage call)', () => {
    const links = createLinks()
    links.spawn('toolu_send', 'agent-1')
    expect(mirror(asst([agentCall('toolu_send', 'SendMessage')]), links).toolUses[0]).toMatchObject({ tool: 'SendMessage', agentId: 'agent-1' })
  })

  it('a denied spawn leaves no link: the call stays a plain call, and other tools never get one', () => {
    const links = createLinks()
    const m = mirror(asst([agentCall('toolu_denied'), { tool_use_id: 'b1', tool: 'Bash', input: {} }]), links)
    expect(m.toolUses.every(u => !('agentId' in u))).toBe(true)
  })

  it('a field that flickers keeps one stable hash: once the engine named the agent, a later absence changes nothing', () => {
    const links = createLinks()
    const present = mirror(asst([agentCall('toolu_9', 'Agent', 'agent-9')]), links)
    const absent = mirror(asst([agentCall('toolu_9')]), links)
    const again = mirror(asst([agentCall('toolu_9', 'Agent', 'agent-9')]), links)
    expect(hashMsg(absent)).toBe(hashMsg(present))
    expect(hashMsg(again)).toBe(hashMsg(present))
    // a mod reload loses the map: the engine's field is the fallback
    expect(mirror(asst([agentCall('toolu_9', 'Agent', 'agent-9')]), createLinks()).toolUses[0]!.agentId).toBe('agent-9')
  })

  it('without a ctx the engine\'s field passes through, and nothing else changes in a message', () => {
    expect(mirror(asst([agentCall('t', 'Agent', 'x')])).toolUses[0]!.agentId).toBe('x')
    const plain = mirror({ role: 'assistant', text: 'a', toolUses: [tool('t', true)] })
    expect(plain).toEqual({ role: 'assistant', text: 'a', toolUses: [{ tool_use_id: 't', tool: 'Bash', input: { command: 'ls' }, text: 'ok' }] })
  })
})

describe('edit results of subagents (subagent-view D9)', () => {
  const edit = (id: string, result?: unknown): Msg => ({ role: 'assistant', text: '', toolUses: [{ tool_use_id: id, tool: 'Edit', input: { file_path: '/a', old_string: 'x', new_string: 'y' }, text: 'ok', ...(result !== undefined ? { result } : {}) }] })
  const patch = { structuredPatch: [{ oldStart: 1, oldLines: 1, newStart: 1, newLines: 1, lines: ['-x', '+y'] }] }

  it('a subagent edit\'s pushed message carries structuredPatch from the captured result', () => {
    const results = createEditResults()
    results.set('agent-1', 't1', patch)
    const ctx: MirrorCtx = { agentOf: () => undefined, resultOf: id => results.get(id) }
    const m = mirror(edit('t1'), ctx)
    expect(m.toolUses[0]!.result).toEqual(patch)
    // the engine's own result (a main edit) is never replaced
    expect(mirror(edit('t1', { own: true }), ctx).toolUses[0]!.result).toEqual({ own: true })
    // another tool is never given one
    expect(mirror({ role: 'assistant', text: '', toolUses: [{ tool_use_id: 't1', tool: 'Bash', input: {} }] }, ctx).toolUses[0]!.result).toBeUndefined()
  })

  it('past the cap the oldest entry is gone and its message has no result', () => {
    const big = (n: number) => ({ structuredPatch: [], originalFile: 'x'.repeat(n) })
    const results = createEditResults(1000)
    results.set('a', 'old', big(400))
    results.set('a', 'mid', big(400))
    results.set('a', 'new', big(400)) // 1,200+ bytes: the oldest goes
    expect(results.get('old')).toBeUndefined()
    expect(results.get('mid')).toBeDefined()
    expect(results.get('new')).toBeDefined()
    expect(results.bytes).toBeLessThanOrEqual(1000)
    const ctx: MirrorCtx = { agentOf: () => undefined, resultOf: id => results.get(id) }
    expect('result' in mirror(edit('old'), ctx).toolUses[0]!).toBe(false)
    results.set('a', 'huge', big(5000)) // one result over the cap is not kept
    expect(results.get('huge')).toBeUndefined()
  })

  it('an agent\'s entries are dropped once its run is sealed and acknowledged', () => {
    const results = createEditResults()
    results.set('a', 't1', patch)
    results.set('b', 't2', patch)
    results.release('a')
    expect(results.get('t1')).toBeUndefined()
    expect(results.get('t2')).toBeDefined()
    expect(results.count).toBe(1)
    results.clear()
    expect(results.bytes).toBe(0)
  })
})

describe('the transcript path (terminal-prompt-images D2)', () => {
  it('is sent once, again when it changes, and alone when only it changed', () => {
    const plan = (acked: Acked, transcript?: string) => planPush(acked, { session: 's', messages: [u('hi')], transcript })
    const first = plan(emptyAcked())
    expect(first.body.transcript).toBeUndefined()
    const found = plan(first.next, '/p/s.jsonl')
    expect([found.empty, found.body.transcript]).toEqual([false, '/p/s.jsonl'])
    const again = plan(found.next, '/p/s.jsonl')
    expect([again.empty, again.body.transcript]).toEqual([true, undefined])
    expect(plan(found.next).next.transcript).toBe('/p/s.jsonl')
    expect(plan(found.next, '/q/s.jsonl').body.transcript).toBe('/q/s.jsonl')
  })
})
