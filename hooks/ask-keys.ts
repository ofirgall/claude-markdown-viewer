// Key delivery for remote answers (mobile-viewer D5.2, tasks 4.4): the key sequence of each dialog, the record of
// which dialogs are open, and the sending through agents-bridge's `agent.keys {agent, keys}` op.
//
// `agent.keys` is a separate agents-bridge change (protocol minor >= 1; types in src/shared/prompt-protocol.ts). With
// the bridge's hello at minor 0, or not connected, `supported()` is false and plan and permission asks are published
// `answerable:false`; the op is never called. Key names are abstract: up down left right enter tab escape space
// backspace, 0-9; text is typed as it is.
//
// The layouts are the ones measured on Claude Code 2.1.352 (design.md, "Spike results (S2)"); a different release
// may need a different map, which is why it all lives here, in one module with tests.
import type { AgentKeyStep } from '../src/shared/prompt-protocol'

// (src/shared/prompt-protocol.ts AGENT_KEYS and AGENT_KEYS_MINOR; types only are imported, nothing from src/ at run time)
const AGENT_KEYS = 'agent.keys'
const AGENT_KEYS_MINOR = 1
import type { PlanAnswer, PermissionAnswer, QuestionAnswer, QuestionItem, QuestionOption } from '../src/shared/ask-protocol'

/** one key press by name (`enter`, `down`, `space`, `escape`, a digit), or text typed as it is */
export type KeyStep = { key: string } | { text: string }
const K = (key: string): KeyStep => ({ key })
const T = (text: string): KeyStep => ({ text })

/** Pause between two presses (the spikes ran 0.25 s apart; faster is not measured). */
export const KEY_GAP_MS = 250
/** After the ask opens and no dialog signal exists (plan), the first key waits this long for the dialog to be drawn. */
export const PLAN_SETTLE_MS = 1200

// ---- permission

/**
 * Ids of the permission choices the mod publishes and can press. The terminal's own rows vary per call (a "don't ask
 * again" row only when it offers one, an "auto mode" row, No always last) and the mod cannot read them, so only the two
 * ends that do not depend on them are offered: Yes is always row 1 (10 of 10 runs), and Escape declines.
 */
export const PERMISSION_CHOICES = [
  { id: 'allow_once', label: 'Allow once' },
  // Escape: the terminal's dialog has no fixed "No" row to key, so a remote deny interrupts the turn (the person chose this)
  { id: 'deny', label: 'Deny and interrupt' },
] as const

export function permissionKeys(a: PermissionAnswer): KeyStep[] | undefined {
  if (a?.choice === 'allow_once') return [K('1')]
  if (a?.choice === 'deny') return [K('escape')]
  return undefined
}

// ---- question (the fallback: remote answers to a question are returned, not keyed)

const labelOf = (o: string | QuestionOption) => (typeof o === 'string' ? o : o.label)

/**
 * The keys that answer a whole AskUserQuestion dialog. Layout (S2): a tab per question then Submit; a question's rows
 * are its options, then "Type something else" (typed text goes there directly and ticks itself), and for a
 * multi-select a last row "Next". Single-select: Enter picks the row under the cursor and moves to the next tab.
 * Multi-select: Space toggles, Down to "Next", Enter moves on. The Submit tab starts on "Submit answers": Enter.
 * The cursor starts on the first row of every tab. A lone single-select question has no Submit tab (measured in the live check); a lone multi-select one is not measured.
 * Undefined when an answer names a label the question does not have.
 */
export function questionKeys(questions: QuestionItem[], answer: QuestionAnswer): KeyStep[] | undefined {
  const keys: KeyStep[] = []
  for (const q of questions) {
    const a = answer.answers.find(x => x.question === q.question)
    if (!a) return undefined
    const labels = q.options.map(labelOf)
    const other = labels.length // the "Type something else" row
    let cursor = 0
    const down = (to: number) => { for (; cursor < to; cursor++) keys.push(K('down')) }
    const picks = a.labels.map(l => labels.indexOf(l))
    if (picks.some(i => i < 0)) return undefined
    const text = a.other?.trim() ? a.other : undefined
    if (!q.multiSelect) {
      if (picks.length + (text ? 1 : 0) !== 1) return undefined
      if (text !== undefined) { down(other); keys.push(T(text)) } else down(picks[0]!)
      keys.push(K('enter'))
    } else {
      for (const i of [...picks].sort((x, y) => x - y)) { down(i); keys.push(K('space')) }
      if (text !== undefined) { down(other); keys.push(T(text)) }
      down(other + 1) // "Next"
      keys.push(K('enter'))
    }
  }
  // a lone single-select question has no Submit tab: Enter on its row ends the dialog (seen live); every other shape ends on Submit
  if (!(questions.length === 1 && !questions[0]!.multiSelect)) keys.push(K('enter')) // Submit answers
  return keys
}

// ---- plan

/** The approval choices the mod publishes for a plan: rows 1 and 2 of the dialog (S2). Row 3 is the rejection. */
export const PLAN_CHOICES = [
  { id: 'approve_auto', label: 'Yes, and use auto mode' },
  { id: 'approve_manual', label: 'Yes, manually approve edits' },
] as const

/**
 * Approval is a digit (1: auto mode, 2: manual approval) and changes the permission mode the way the terminal does,
 * which a returned result does not (S1). Rejection with feedback does not need keys (`{ deny }`); this is its keyed
 * form: digit 3 focuses the feedback field, type it, Enter.
 */
export function planKeys(a: PlanAnswer): KeyStep[] | undefined {
  if (a?.decision === 'approve') {
    if (a.choice === 'approve_manual') return [K('2')]
    if (a.choice === undefined || a.choice === 'approve_auto') return [K('1')]
    return undefined
  }
  if (a?.decision === 'reject') return [K('3'), ...(a.feedback ? [T(a.feedback)] : []), K('enter')]
  return undefined
}

// ---- which dialogs are open

/**
 * `ui.render` on `AskUserQuestion` and `Ask` carries the call's `tool_use_id` while the dialog is drawn: that is the
 * only signal the mod has of a dialog opening. Nothing reports one closing, so a dialog is open from its first render
 * until the mod's `tool.call` wrapper sees the call finish (`closed`). ExitPlanMode has no render component: for it
 * the mod can only tell that its call is pending, so the caller settles PLAN_SETTLE_MS first.
 */
export function createDialogTracker(sleep: (ms: number) => Promise<void>, now: () => number) {
  const seen = new Map<string, number>()
  const waiters = new Map<string, Set<() => void>>()
  return {
    /** a `ui.render` of the dialog for this call was heard */
    opened(id: string) {
      if (!seen.has(id)) seen.set(id, now())
      for (const w of waiters.get(id) ?? []) w()
      waiters.delete(id)
      while (seen.size > 200) seen.delete(seen.keys().next().value!) // ids of dialogs never reported closed
    },
    closed(id: string) { seen.delete(id) },
    clear() { seen.clear() },
    isOpen: (id: string) => seen.has(id),
    /** true once the dialog for `id` has been drawn, false after `ms` without it */
    async waitOpen(id: string, ms: number): Promise<boolean> {
      if (seen.has(id)) return true
      return new Promise<boolean>(resolve => {
        const set = waiters.get(id) ?? new Set()
        waiters.set(id, set)
        const hit = () => resolve(true)
        set.add(hit)
        void sleep(ms).then(() => { set.delete(hit); resolve(seen.has(id)) })
      })
    },
  }
}
export type DialogTracker = ReturnType<typeof createDialogTracker>

// ---- sending

export interface KeyDeps {
  /** the session's agents-bridge key; without one nothing can be pressed */
  agent: () => string | undefined
  /** the protocol version the bridge said hello with; undefined while not connected */
  version: () => { major: number; minor: number } | undefined
  /** the bridge's rpc over its live connection (bridge-client.ts `rpc`); throws when not connected */
  rpc: (op: string, args: unknown) => Promise<{ ok: boolean; result?: unknown; error?: { code?: string; message?: string; data?: unknown } }>
  sleep: (ms: number) => Promise<void>
  now: () => number
  log: (line: string) => void
}

export type Delivery = { ok: true } | { ok: false; reason: string }

export function createKeyDelivery(deps: KeyDeps) {
  return {
    /** Whether remote answers can be pressed: an agent key, and a bridge at protocol major 1, minor >= 1 (AGENT_KEYS_MINOR). */
    supported(): boolean {
      const v = deps.version()
      return !!deps.agent() && !!v && v.major === 1 && v.minor >= AGENT_KEYS_MINOR
    },

    /**
     * Press `steps`, one `agent.keys` call each (a call can queue behind another delivery for up to 15 s: the
     * transport's timeout is 20 s), KEY_GAP_MS apart. `open()` is asked before every press: when the
     * dialog has closed, the rest is dropped (a key sent into a closed dialog lands in the prompt box).
     * `settleMs` waits first, for a dialog with no open signal.
     */
    async press(steps: KeyStep[], opts: { open: () => boolean; waitOpen?: () => Promise<boolean>; settleMs?: number }): Promise<Delivery> {
      const agent = deps.agent()
      if (!agent) return { ok: false, reason: 'no agent key' }
      if (opts.waitOpen && !(await opts.waitOpen())) return { ok: false, reason: 'the dialog never opened' }
      if (opts.settleMs) await deps.sleep(opts.settleMs)
      for (let i = 0; i < steps.length; i++) {
        if (!opts.open()) return { ok: false, reason: i === 0 ? 'the dialog had closed' : `the dialog closed after ${i} of ${steps.length} keys` }
        if (i > 0) {
          await deps.sleep(KEY_GAP_MS)
          if (!opts.open()) return { ok: false, reason: `the dialog closed after ${i} of ${steps.length} keys` }
        }
        let r: Awaited<ReturnType<KeyDeps['rpc']>>
        try { r = await deps.rpc(AGENT_KEYS, { agent, keys: [steps[i]! satisfies AgentKeyStep] }) } catch (e) {
          return { ok: false, reason: `the bridge was not reachable: ${String((e as Error)?.message ?? e)}` }
        }
        if (!r.ok) {
          // `unavailable` with data.pressed: some of the keys went in before it failed. Never retried: a repeat would
          // press them twice into a dialog that has moved on. The caller only reports it.
          const pressed = (r.error?.data as { pressed?: unknown } | undefined)?.pressed
          return { ok: false, reason: `agent.keys refused: ${r.error?.code ?? ''} ${r.error?.message ?? ''}${pressed !== undefined ? ` (pressed ${JSON.stringify(pressed)})` : ''}`.trim() }
        }
      }
      return { ok: true }
    },
  }
}
export type KeyDelivery = ReturnType<typeof createKeyDelivery>
