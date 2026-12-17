// The ask hooks' logic (mobile-viewer D4, tasks 4.2, 4.3, 4.5), with injected dependencies so it runs under test:
//   question   tool.call AskUserQuestion  race next(e) against the remote answer; the remote answer is RETURNED
//   plan       tool.call ExitPlanMode     race too; a rejection is returned as {deny}, an approval is KEYED (a returned
//                                          result leaves the permission mode in plan, S1) and the terminal's next(e)
//                                          resolves when the dialog closes
//   check      tool.check                 publish a permission ask when the verdict is `ask`, return the verdict unchanged
//   finished   the tool.call wrapper      the call ran or was refused: close its ask
//   elicitation / elicitationResult       classic hooks: publish answerable:false, close on the result; never block
// Nothing here delays the terminal: asks are published without awaiting the daemon, and an error in this layer
// falls back to what the call would have done without it.
import type { AskClient, AskHandle } from './ask-client'
import { PERMISSION_CHOICES, PLAN_CHOICES, PLAN_SETTLE_MS, permissionKeys, planKeys, type DialogTracker, type KeyDelivery } from './ask-keys'
import type { PermissionAnswer, PlanAnswer, QuestionAnswer, QuestionItem } from '../src/shared/ask-protocol'

export interface AskHooksDeps {
  client: AskClient
  keys: KeyDelivery
  dialogs: DialogTracker
  now: () => number
  log: (line: string) => void
}

/** tools whose dialog is the call itself: their own hooks race them, tool.check must not also publish them */
const OWN_DIALOG = new Set(['AskUserQuestion', 'ExitPlanMode'])
const NEVER = new Promise<never>(() => {})
const labelOf = (o: string | { label: string }) => (typeof o === 'string' ? o : o.label)

/** The tool's own result for a remote answer: `{questions, answers: {<question>: <label, labels comma-joined, or Other text>}}`. */
export function questionResult(questions: QuestionItem[], answer: unknown): { questions: QuestionItem[]; answers: Record<string, string> } | undefined {
  const given = (answer as QuestionAnswer | undefined)?.answers
  if (!Array.isArray(given)) return undefined
  const answers: Record<string, string> = {}
  for (const q of questions) {
    const a = given.find(x => x?.question === q.question)
    if (!a || !Array.isArray(a.labels)) return undefined
    const known = q.options.map(labelOf)
    if (a.labels.some(l => typeof l !== 'string' || !known.includes(l))) return undefined
    const other = typeof a.other === 'string' && a.other.trim() ? [a.other] : []
    const parts = [...a.labels, ...other]
    if (!parts.length || (!q.multiSelect && parts.length > 1)) return undefined
    answers[q.question] = parts.join(', ')
  }
  return { questions, answers }
}

const summaryOfInput = (tool: string, input: unknown): string => {
  const o = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const first = ['command', 'file_path', 'path', 'url', 'pattern', 'query', 'description'].map(k => o[k]).find(v => typeof v === 'string') as string | undefined
  const s = (first ?? JSON.stringify(input) ?? '').replace(/\s+/g, ' ').trim()
  return s.length > 300 ? s.slice(0, 299) + '…' : s
}
const inputText = (input: unknown): string => {
  let s = ''
  try { s = typeof input === 'string' ? input : JSON.stringify(input, null, 2) ?? '' } catch { /* not serializable */ }
  return s.length > 4000 ? s.slice(0, 3999) + '…' : s
}
const safeId = (s: string) => s.replace(/[^A-Za-z0-9._:@-]/g, '_').slice(0, 190)

export function createAskHooks(d: AskHooksDeps) {
  let elicitations = 0
  const byServer = new Map<string, string[]>() // elicitation ask ids per MCP server, oldest first

  const wrap = <T>(what: string, f: () => T): T | undefined => {
    try { return f() } catch (e) { d.log(`${what}: ${String(e)}`); return undefined }
  }

  /** race the terminal's own `next(e)` (`term`) against a remote outcome; `remote` resolves to a result to return, or never */
  async function race<R>(h: AskHandle, term: Promise<R>, remote: Promise<{ out: R; from: 'desktop' | 'phone' } | never>): Promise<R> {
    type T = { t: true; r: R } | { t: true; err: unknown }
    const t: Promise<T> = term.then(r => ({ t: true as const, r }), err => ({ t: true as const, err })) // also swallows the late rejection after a remote win
    const w = await Promise.race([t, remote])
    if ('t' in w) {
      void h.done() // by whoever answered: the terminal, or the remote whose keys the dialog took
      if ('err' in w) throw w.err
      return w.r
    }
    void h.done(w.from)
    return w.out
  }

  return {
    async question(e: any, next: (e: any) => Promise<any>): Promise<any> {
      const id: unknown = e?.tool_use_id
      const questions: unknown = e?.questions
      const h = typeof id === 'string' && Array.isArray(questions)
        ? wrap('question publish', () => d.client.open({ id, kind: 'question', payload: { questions }, answerable: true }))
        : undefined
      if (!h) return next(e)
      const term = Promise.resolve().then(() => next(e))
      const remote = h.answer.then(async a => {
        const result = questionResult(questions as QuestionItem[], a.answer)
        if (result) return { out: { result }, from: a.from }
        d.log(`question ${id}: the remote answer did not fit the questions; the terminal's dialog stays`)
        await h.done(a.from, 'invalid_answer')
        return NEVER
      })
      return race(h, term, remote)
    },

    async plan(e: any, next: (e: any) => Promise<any>): Promise<any> {
      const id: unknown = e?.tool_use_id
      const h = typeof id === 'string'
        ? wrap('plan publish', () => d.client.open({
          id, kind: 'plan', answerable: d.keys.supported(),
          payload: { plan: typeof e?.plan === 'string' ? e.plan : '', choices: PLAN_CHOICES },
        }))
        : undefined
      if (!h) return next(e)
      const openedAt = d.now()
      const term = Promise.resolve().then(() => next(e))
      const remote = h.answer.then(async a => {
        const ans = a.answer as PlanAnswer
        if (ans?.decision === 'reject') {
          return { out: { deny: ans.feedback?.trim() || 'The user rejected the plan.' }, from: a.from }
        }
        const steps = planKeys(ans)
        const fail = async (why: string) => {
          d.log(`plan ${id}: not delivered: ${why}`)
          await h.done(a.from, `delivery_failed: ${why}`)
          return NEVER
        }
        if (!steps) return fail('the answer names no approval choice')
        if (!d.keys.supported()) return fail('no key delivery')
        const r = await d.keys.press(steps, { open: () => h.isOpen(), settleMs: Math.max(0, PLAN_SETTLE_MS - (d.now() - openedAt)) })
        if (!r.ok) return fail(r.reason)
        return NEVER // the dialog closes under the keys and the terminal's next(e) resolves: it wins the race
      })
      return race(h, term, remote)
    },

    /** tool.check: publish, return the verdict as it came */
    async check(e: any, next: (e: any) => Promise<any>): Promise<any> {
      const v = await next(e)
      const id: unknown = e?.tool_use_id
      if (v?.decision === 'ask' && typeof id === 'string' && !OWN_DIALOG.has(e.tool)) {
        wrap('permission publish', () => {
          const h = d.client.open({
            id, kind: 'permission', answerable: d.keys.supported(),
            payload: {
              tool: e.tool, summary: summaryOfInput(e.tool, e.input), input: inputText(e.input),
              ...(v.reason ? { reason: v.reason } : {}), choices: PERMISSION_CHOICES,
            },
          })
          void h?.answer.then(async a => {
            const steps = permissionKeys(a.answer as PermissionAnswer)
            const fail = async (why: string) => { d.log(`permission ${id}: not delivered: ${why}`); await h.done(a.from, `delivery_failed: ${why}`) }
            if (!steps) return fail('the answer names no choice')
            if (!d.keys.supported()) return fail('no key delivery')
            const r = await d.keys.press(steps, { open: () => h.isOpen() && d.dialogs.isOpen(id), waitOpen: () => d.dialogs.waitOpen(id, 5000) })
            if (!r.ok) return fail(r.reason)
          }).catch(err => d.log(`permission ${id}: ${String(err)}`))
        })
      }
      return v
    },

    /** retry the closings that failed (call at the start of a turn or call: a fresh context) */
    flush: () => d.client.flush(),

    /** the tool.call wrapper's end: the call ran or was refused, so its dialog is gone */
    finished(e: any) {
      const id: unknown = e?.tool_use_id
      if (typeof id !== 'string') return
      d.dialogs.closed(id)
      const h = wrap('finish', () => d.client.get(id))
      if (h) void h.done()
    },

    /**
     * The turn ended with dialogs possibly open: an interrupt (Esc on a permission dialog) aborts the call's hooks, so
     * the tool.call wrapper never sees it finish (seen live). No dialog can be open once the turn is over.
     */
    async turnEnded(session: string, outcome: string) {
      d.dialogs.clear()
      byServer.clear()
      await wrap('turn end', () => d.client.closeSession(session, outcome))
    },

    async elicitation(e: any, next: (e: any) => Promise<any>): Promise<any> {
      const server = String(e?.mcp_server_name ?? '')
      const id = e?.elicitation_id ? `el:${safeId(String(e.elicitation_id))}` : `el:${safeId(server)}:${++elicitations}`
      const props = ((e?.requested_schema as any)?.properties ?? {}) as Record<string, any>
      const required: string[] = Array.isArray((e?.requested_schema as any)?.required) ? (e.requested_schema as any).required : []
      const fields = Object.entries(props).map(([name, p]) => ({
        name, label: typeof p?.title === 'string' ? p.title : undefined, description: typeof p?.description === 'string' ? p.description : undefined,
        type: Array.isArray(p?.enum) ? 'enum' : p?.type === 'number' || p?.type === 'integer' ? 'number' : p?.type === 'boolean' ? 'boolean' : 'string',
        required: required.includes(name),
        ...(Array.isArray(p?.enum) ? { options: p.enum.map(String) } : {}),
        ...(p?.default !== undefined ? { default: p.default } : {}),
      }))
      const h = wrap('elicitation publish', () => d.client.open({
        id, kind: 'elicitation', answerable: false,
        payload: { message: String(e?.message ?? ''), server, ...(e?.mode ? { mode: e.mode } : {}), ...(e?.url ? { url: e.url } : {}), fields },
      }))
      if (h) byServer.set(server, [...(byServer.get(server) ?? []), id])
      return next(e) // never held: the terminal's dialog opens as it would without this
    },

    async elicitationResult(e: any, next: (e: any) => Promise<any>): Promise<any> {
      const server = String(e?.mcp_server_name ?? '')
      const queue = byServer.get(server) ?? []
      const id = e?.elicitation_id ? `el:${safeId(String(e.elicitation_id))}` : queue[0]
      if (id) {
        byServer.set(server, queue.filter(x => x !== id))
        const h = wrap('elicitation close', () => d.client.get(id))
        if (h) void h.done('terminal', typeof e?.action === 'string' ? e.action : undefined)
      }
      return next(e)
    },
  }
}
export type AskHooks = ReturnType<typeof createAskHooks>
