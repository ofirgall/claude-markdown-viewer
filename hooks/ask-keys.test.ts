import { describe, expect, it, vi } from 'vitest'
import { PLAN_SETTLE_MS, createDialogTracker, createKeyDelivery, permissionKeys, planKeys, questionKeys, type KeyDeps, type KeyStep } from './ask-keys'

// The layouts and sequences recorded in the S2 spike (design.md, "Spike results"): ask_loop.sh's two variants.
const QS = [
  { question: 'Pick a color?', options: [{ label: 'Red' }, { label: 'Blue' }] },
  { question: 'Pick fruits?', multiSelect: true, options: [{ label: 'Apple' }, { label: 'Pear' }, { label: 'Plum' }] },
]
const name = (s: KeyStep[]) => s.map(x => ('key' in x ? x.key : `<${x.text}>`)).join(' ')

describe('key maps', () => {
  it('question: the recorded sequence for Red; Apple and Plum', () => {
    const k = questionKeys(QS, { answers: [{ question: 'Pick a color?', labels: ['Red'] }, { question: 'Pick fruits?', labels: ['Apple', 'Plum'] }] })!
    expect(name(k)).toBe('enter space down down space down down enter enter')
  })
  it('question: the recorded sequence for Other "foo"; Pear and Other "kiwi"', () => {
    const k = questionKeys(QS, { answers: [{ question: 'Pick a color?', labels: [], other: 'foo' }, { question: 'Pick fruits?', labels: ['Pear'], other: 'kiwi' }] })!
    expect(name(k)).toBe('down down <foo> enter down space down down <kiwi> down enter enter')
  })
  it('question: a later single-select option, labels in any order, and unknown labels refused', () => {
    expect(name(questionKeys([QS[0]!], { answers: [{ question: 'Pick a color?', labels: ['Blue'] }] })!)).toBe('down enter')
    const multi = questionKeys([QS[1]!], { answers: [{ question: 'Pick fruits?', labels: ['Plum', 'Apple'] }] })!
    expect(name(multi)).toBe('space down down space down down enter enter')
    expect(questionKeys(QS, { answers: [{ question: 'Pick a color?', labels: ['Green'] }, { question: 'Pick fruits?', labels: [] }] })).toBeUndefined()
    expect(questionKeys(QS, { answers: [{ question: 'Pick a color?', labels: ['Red'] }] })).toBeUndefined()
  })
  it('permission: Yes is the digit 1, deny is Escape; anything else is refused', () => {
    expect(permissionKeys({ choice: 'allow_once' })).toEqual([{ key: '1' }])
    expect(permissionKeys({ choice: 'deny' })).toEqual([{ key: 'escape' }])
    expect(permissionKeys({ choice: 'allow_always' })).toBeUndefined()
  })
  it('plan: digits 1 and 2 approve; rejection is digit 3, the feedback, Enter', () => {
    expect(planKeys({ decision: 'approve' })).toEqual([{ key: '1' }])
    expect(planKeys({ decision: 'approve', choice: 'approve_manual' })).toEqual([{ key: '2' }])
    expect(planKeys({ decision: 'approve', choice: 'nope' })).toBeUndefined()
    expect(planKeys({ decision: 'reject', feedback: 'split step 3' })).toEqual([{ key: '3' }, { text: 'split step 3' }, { key: 'enter' }])
  })
})

function rig(over: Partial<KeyDeps> = {}) {
  const sent: any[] = []
  const sleeps: number[] = []
  const deps: KeyDeps = {
    agent: () => 'herdr:p1',
    version: () => ({ major: 1, minor: 1 }),
    rpc: vi.fn(async (op, args) => { sent.push({ op, args }); return { ok: true } }),
    sleep: async ms => { sleeps.push(ms) },
    now: () => 0,
    log: () => {},
    ...over,
  }
  return { keys: createKeyDelivery(deps), sent, sleeps, deps }
}

describe('key delivery', () => {
  it('is supported only from protocol 1.1, with an agent key', () => {
    expect(rig().keys.supported()).toBe(true)
    expect(rig({ version: () => ({ major: 1, minor: 0 }) }).keys.supported()).toBe(false)
    expect(rig({ version: () => undefined }).keys.supported()).toBe(false)
    expect(rig({ agent: () => undefined }).keys.supported()).toBe(false)
    expect(rig({ version: () => ({ major: 2, minor: 0 }) }).keys.supported()).toBe(false)
  })

  it('presses one agent.keys call per key, with a gap between them', async () => {
    const r = rig()
    const out = await r.keys.press([{ key: 'down' }, { text: 'foo' }, { key: 'enter' }], { open: () => true })
    expect(out).toEqual({ ok: true })
    expect(r.sent).toEqual([
      { op: 'agent.keys', args: { agent: 'herdr:p1', keys: [{ key: 'down' }] } },
      { op: 'agent.keys', args: { agent: 'herdr:p1', keys: [{ text: 'foo' }] } },
      { op: 'agent.keys', args: { agent: 'herdr:p1', keys: [{ key: 'enter' }] } },
    ])
    expect(r.sleeps).toEqual([250, 250])
  })

  it('sends no keys when the dialog has already closed', async () => {
    const r = rig()
    const out = await r.keys.press([{ key: '1' }], { open: () => false })
    expect(out).toMatchObject({ ok: false })
    expect(r.sent).toHaveLength(0)
  })

  it('stops between keys when the dialog closes, sending no more', async () => {
    const r = rig()
    let open = true
    r.deps.rpc = vi.fn(async (op, args) => { r.sent.push({ op, args }); open = false; return { ok: true } })
    const out = await createKeyDelivery(r.deps).press([{ key: 'down' }, { key: 'enter' }, { key: 'enter' }], { open: () => open })
    expect(out).toEqual({ ok: false, reason: 'the dialog closed after 1 of 3 keys' })
    expect(r.sent).toHaveLength(1)
  })

  it('waits for the dialog to open first, and gives up when it never does', async () => {
    const r = rig()
    expect(await r.keys.press([{ key: '1' }], { open: () => true, waitOpen: async () => false })).toMatchObject({ ok: false })
    expect(r.sent).toHaveLength(0)
    await r.keys.press([{ key: '1' }], { open: () => true, settleMs: PLAN_SETTLE_MS })
    expect(r.sleeps).toEqual([PLAN_SETTLE_MS])
  })

  it('reports a refusal or an unreachable bridge instead of throwing', async () => {
    const refused = rig({ rpc: async () => ({ ok: false, error: { code: 'no_driver', message: 'none' } }) })
    expect(await refused.keys.press([{ key: '1' }], { open: () => true })).toEqual({ ok: false, reason: 'agent.keys refused: no_driver none' })
    const partial = rig({ rpc: async () => ({ ok: false, error: { code: 'unavailable', message: 'x', data: { pressed: 1 } } }) })
    const out = await partial.keys.press([{ key: 'down' }, { key: 'enter' }], { open: () => true })
    expect(out).toMatchObject({ ok: false, reason: expect.stringContaining('(pressed 1)') })
    expect(partial.sent).toHaveLength(0) // not retried: one rpc call, then stop
    const down = rig({ rpc: async () => { throw new Error('bridge not connected') } })
    expect(await down.keys.press([{ key: '1' }], { open: () => true })).toMatchObject({ ok: false })
  })
})

describe('dialog tracker', () => {
  it('is open from the first render until closed; waitOpen resolves on a render or times out', async () => {
    const timers: (() => void)[] = []
    const t = createDialogTracker(() => new Promise<void>(r => { timers.push(r) }), () => 0)
    expect(t.isOpen('a')).toBe(false)
    const w = t.waitOpen('a', 100)
    t.opened('a')
    expect(await w).toBe(true)
    expect(t.isOpen('a')).toBe(true)
    t.closed('a')
    expect(t.isOpen('a')).toBe(false)
    const late = t.waitOpen('b', 100)
    timers.at(-1)!()
    expect(await late).toBe(false)
  })
})
