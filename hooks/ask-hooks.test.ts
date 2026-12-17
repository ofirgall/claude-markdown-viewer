import { describe, expect, it, vi } from 'vitest'
import { createAskHooks, questionResult } from './ask-hooks'
import type { AskHandle, AskInput, RemoteAnswer } from './ask-client'

const tick = async (n = 30) => { for (let i = 0; i < n; i++) await Promise.resolve() }
const QS = [
  { question: 'Pick a color?', options: [{ label: 'Red' }, { label: 'Blue' }] },
  { question: 'Pick fruits?', multiSelect: true, options: [{ label: 'Apple' }, { label: 'Pear' }] },
]

function fakeHandle(input: AskInput) {
  let resolve!: (a: RemoteAnswer) => void
  const answer = new Promise<RemoteAnswer>(r => { resolve = r })
  let from: 'desktop' | 'phone' | undefined
  let open = true
  const done = vi.fn(async (by?: string, outcome?: string) => { open = false; return void [by ?? from ?? 'terminal', outcome] })
  const h: AskHandle = { id: input.id, session: 's1', answer, answeredBy: () => from, isOpen: () => open, done: done as any }
  return { h, done, remote: (a: RemoteAnswer) => { from = a.from; resolve(a) } }
}

function rig(opts: { keys?: boolean; press?: any } = {}) {
  const handles = new Map<string, ReturnType<typeof fakeHandle>>()
  const opened: AskInput[] = []
  const client: any = {
    open: (i: AskInput) => { opened.push(i); const f = fakeHandle(i); handles.set(i.id, f); return f.h },
    get: (id: string) => handles.get(id)?.h,
  }
  const press = opts.press ?? vi.fn(async () => ({ ok: true as const }))
  const keys: any = { supported: () => opts.keys ?? true, press }
  const dialogs: any = { isOpen: () => true, waitOpen: async () => true, closed: vi.fn() }
  const hooks = createAskHooks({ client, keys, dialogs, now: () => 0, log: () => {} })
  return { hooks, handles, opened, press, dialogs }
}
const deferred = <T>() => { let resolve!: (v: T) => void, reject!: (e: unknown) => void; const p = new Promise<T>((a, b) => { resolve = a; reject = b }); return { p, resolve, reject } }

describe('questionResult', () => {
  it('maps question text to the label, the labels comma-joined, or the Other text', () => {
    const r = questionResult(QS, { answers: [{ question: 'Pick a color?', labels: [], other: 'foo' }, { question: 'Pick fruits?', labels: ['Apple', 'Pear'] }] })
    expect(r).toEqual({ questions: QS, answers: { 'Pick a color?': 'foo', 'Pick fruits?': 'Apple, Pear' } })
    expect(questionResult(QS, { answers: [{ question: 'Pick a color?', labels: ['Red', 'Blue'] }, { question: 'Pick fruits?', labels: ['Pear'] }] })).toBeUndefined()
    expect(questionResult(QS, { answers: [] })).toBeUndefined()
  })
})

describe('AskUserQuestion race', () => {
  it('remote wins: returns the answers as the tool result, posts done by the remote, discards the late rejection', async () => {
    const r = rig()
    const term = deferred<any>()
    const e = { tool: 'AskUserQuestion', tool_use_id: 'toolu_q', questions: QS }
    const out = r.hooks.question(e, () => term.p)
    expect(r.opened[0]).toMatchObject({ id: 'toolu_q', kind: 'question', answerable: true, payload: { questions: QS } })
    r.handles.get('toolu_q')!.remote({ from: 'phone', answer: { answers: [{ question: 'Pick a color?', labels: ['Blue'] }, { question: 'Pick fruits?', labels: ['Apple'] }] } })
    await expect(out).resolves.toEqual({ result: { questions: QS, answers: { 'Pick a color?': 'Blue', 'Pick fruits?': 'Apple' } } })
    expect(r.handles.get('toolu_q')!.done).toHaveBeenCalledWith('phone')
    term.reject(new Error("The user doesn't want to proceed")) // the spike's late rejection: no unhandled rejection
    await tick()
  })

  it('terminal wins: posts done by the terminal and returns the terminal result', async () => {
    const r = rig()
    const term = deferred<any>()
    const out = r.hooks.question({ tool: 'AskUserQuestion', tool_use_id: 'toolu_q', questions: QS }, () => term.p)
    term.resolve({ result: { answers: { x: 'y' } } })
    await expect(out).resolves.toEqual({ result: { answers: { x: 'y' } } })
    expect(r.handles.get('toolu_q')!.done).toHaveBeenCalledWith() // default by: the terminal (nobody answered)
  })

  it('a terminal rejection is rethrown as it was', async () => {
    const r = rig()
    const out = r.hooks.question({ tool: 'AskUserQuestion', tool_use_id: 't', questions: QS }, async () => { throw new Error('boom') })
    await expect(out).rejects.toThrow('boom')
  })

  it('a remote answer that does not fit leaves the terminal in charge', async () => {
    const r = rig()
    const term = deferred<any>()
    const out = r.hooks.question({ tool: 'AskUserQuestion', tool_use_id: 'toolu_q', questions: QS }, () => term.p)
    r.handles.get('toolu_q')!.remote({ from: 'desktop', answer: { answers: [] } })
    await tick()
    expect(r.handles.get('toolu_q')!.done).toHaveBeenCalledWith('desktop', 'invalid_answer')
    term.resolve({ result: 'terminal' })
    await expect(out).resolves.toEqual({ result: 'terminal' })
  })

  it('without a tool_use_id it is the plain call', async () => {
    const r = rig()
    const next = vi.fn(async () => 'plain')
    expect(await r.hooks.question({ tool: 'AskUserQuestion', questions: QS }, next)).toBe('plain')
    expect(r.opened).toHaveLength(0)
  })
})

describe('ExitPlanMode race', () => {
  const e = { tool: 'ExitPlanMode', tool_use_id: 'toolu_p', plan: '1. a 2. b' }
  it('a rejection with feedback is returned as {deny}', async () => {
    const r = rig()
    const term = deferred<any>()
    const out = r.hooks.plan(e, () => term.p)
    expect(r.opened[0]).toMatchObject({ kind: 'plan', answerable: true, payload: { plan: '1. a 2. b' } })
    r.handles.get('toolu_p')!.remote({ from: 'phone', answer: { decision: 'reject', feedback: 'split step 3' } })
    await expect(out).resolves.toEqual({ deny: 'split step 3' })
    expect(r.press).not.toHaveBeenCalled()
    expect(r.handles.get('toolu_p')!.done).toHaveBeenCalledWith('phone')
  })

  it('an approval is keyed; the terminal result then wins and the ask closes by the approver', async () => {
    const r = rig()
    const term = deferred<any>()
    const out = r.hooks.plan(e, () => term.p)
    r.handles.get('toolu_p')!.remote({ from: 'phone', answer: { decision: 'approve', choice: 'approve_manual' } })
    await tick()
    expect(r.press).toHaveBeenCalledTimes(1)
    expect(r.press.mock.calls[0][0]).toEqual([{ key: '2' }])
    term.resolve({ result: 'approved' }) // the dialog took the key and closed
    await expect(out).resolves.toEqual({ result: 'approved' })
    expect(r.handles.get('toolu_p')!.done).toHaveBeenCalledWith() // by: whoever answered (the handle knows)
  })

  it('terminal wins: done by the terminal', async () => {
    const r = rig()
    const out = r.hooks.plan(e, async () => ({ result: 'approved in terminal' }))
    await expect(out).resolves.toEqual({ result: 'approved in terminal' })
  })

  it('is published answerable:false without key delivery; an approval then closes with the reason and the terminal still works', async () => {
    const r = rig({ keys: false })
    const term = deferred<any>()
    const out = r.hooks.plan(e, () => term.p)
    expect(r.opened[0]!.answerable).toBe(false)
    r.handles.get('toolu_p')!.remote({ from: 'phone', answer: { decision: 'approve' } })
    await tick()
    expect(r.handles.get('toolu_p')!.done).toHaveBeenCalledWith('phone', 'delivery_failed: no key delivery')
    term.resolve({ result: 'ok' })
    await expect(out).resolves.toEqual({ result: 'ok' })
  })

  it('a failed key press reports and leaves the terminal in charge', async () => {
    const r = rig({ press: vi.fn(async () => ({ ok: false as const, reason: 'the dialog had closed' })) })
    const term = deferred<any>()
    const out = r.hooks.plan(e, () => term.p)
    r.handles.get('toolu_p')!.remote({ from: 'phone', answer: { decision: 'approve' } })
    await tick()
    expect(r.handles.get('toolu_p')!.done).toHaveBeenCalledWith('phone', 'delivery_failed: the dialog had closed')
    term.resolve({ result: 'x' })
    await expect(out).resolves.toEqual({ result: 'x' })
  })
})

describe('permission (tool.check)', () => {
  const ask = { decision: 'ask', reason: 'needs permission' }
  const e = { tool: 'Bash', tool_use_id: 'toolu_b', input: { command: 'touch /tmp/x' } }
  it('publishes on ask and returns the verdict unchanged', async () => {
    const r = rig()
    const v = await r.hooks.check(e, async () => ask)
    expect(v).toBe(ask)
    expect(r.opened[0]).toMatchObject({ id: 'toolu_b', kind: 'permission', answerable: true, payload: { tool: 'Bash', summary: 'touch /tmp/x', reason: 'needs permission' } })
  })
  it('publishes nothing for allow, deny, a missing id, or the tools whose dialog is the call', async () => {
    const r = rig()
    await r.hooks.check(e, async () => ({ decision: 'allow' }))
    await r.hooks.check(e, async () => ({ decision: 'deny' }))
    await r.hooks.check({ tool: 'Bash', input: {} }, async () => ask)
    await r.hooks.check({ tool: 'ExitPlanMode', tool_use_id: 'x', input: {} }, async () => ask)
    expect(r.opened).toHaveLength(0)
  })
  it('a remote answer is keyed once the dialog is open; Yes is 1', async () => {
    const r = rig()
    await r.hooks.check(e, async () => ask)
    r.handles.get('toolu_b')!.remote({ from: 'phone', answer: { choice: 'allow_once' } })
    await tick()
    expect(r.press.mock.calls[0][0]).toEqual([{ key: '1' }])
  })
  it('answerable:false when keys are unavailable', async () => {
    const r = rig({ keys: false })
    await r.hooks.check(e, async () => ask)
    expect(r.opened[0]!.answerable).toBe(false)
  })
  it('a verdict is returned even when publishing throws', async () => {
    const r = rig()
    ;(r as any).hooks = createAskHooks({ client: { open: () => { throw new Error('x') }, get: () => undefined } as any, keys: { supported: () => true } as any, dialogs: {} as any, now: () => 0, log: () => {} })
    expect(await (r as any).hooks.check(e, async () => ask)).toBe(ask)
  })
  it('the tool.call wrapper closes the ask when the call finishes', async () => {
    const r = rig()
    await r.hooks.check(e, async () => ask)
    r.hooks.finished(e)
    expect(r.handles.get('toolu_b')!.done).toHaveBeenCalledWith()
    expect(r.dialogs.closed).toHaveBeenCalledWith('toolu_b')
  })
})

describe('elicitation', () => {
  const e = { mcp_server_name: 'elicit', message: 'What is your name?', elicitation_id: 'abc 1', requested_schema: { type: 'object', properties: { name: { type: 'string', title: 'Name' } }, required: ['name'] } }
  it('publishes answerable:false with its fields, never holds the dialog, and closes on the result', async () => {
    const r = rig()
    const next = vi.fn(async () => ({ ok: 1 }))
    expect(await r.hooks.elicitation(e, next)).toEqual({ ok: 1 })
    expect(r.opened[0]).toMatchObject({
      id: 'el:abc_1', kind: 'elicitation', answerable: false,
      payload: { message: 'What is your name?', server: 'elicit', fields: [{ name: 'name', label: 'Name', type: 'string', required: true }] },
    })
    await r.hooks.elicitationResult({ mcp_server_name: 'elicit', elicitation_id: 'abc 1', action: 'accept' }, async () => 1)
    expect(r.handles.get('el:abc_1')!.done).toHaveBeenCalledWith('terminal', 'accept')
  })
  it('matches a result with no id to the oldest open ask of that server', async () => {
    const r = rig()
    await r.hooks.elicitation({ mcp_server_name: 's', message: 'm' }, async () => 1)
    await r.hooks.elicitationResult({ mcp_server_name: 's', action: 'decline' }, async () => 1)
    expect([...r.handles.values()][0]!.done).toHaveBeenCalledWith('terminal', 'decline')
  })
})

describe('turn end', () => {
  it('closes every open ask of the session and forgets the open dialogs', async () => {
    const r = rig()
    const closeSession = vi.fn(async () => {})
    const h = createAskHooks({ client: { closeSession } as any, keys: {} as any, dialogs: r.dialogs, now: () => 0, log: () => {} })
    r.dialogs.clear = vi.fn()
    await h.turnEnded('s1', 'interrupted')
    expect(closeSession).toHaveBeenCalledWith('s1', 'interrupted')
    expect(r.dialogs.clear).toHaveBeenCalled()
  })
})
