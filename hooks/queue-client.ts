// The mod's side of queued sends (openspec prompt-composer "Queued sends are visible"): the bridge client hands each
// detached `$.prompt.submit` to `track`, which tells the daemon (POST /queue on the ingest socket) when the send is
// waiting, and how it ended. Pure: no `$`, no Node; register.tsx wires the deps. Nothing here is awaited by the submit,
// and a daemon that is down only costs the report: it is logged, and pending sends are reported again with the next one.
import { QUEUE_PREVIEW, type QueueState } from '../src/shared/queue-protocol'

/** the longest prompt text kept to put back into a draft: what the daemon keeps (src/daemon/queue.ts), so notes on a prompt are not cut off */
const MAX_TEXT = 100_000

export interface QueueDeps {
  /** POST a JSON body to the daemon's socket; resolves the status, throws when unreachable */
  post: (path: string, body: unknown) => Promise<{ status: number }>
  now: () => Promise<number>
  log: (line: string) => void
}

interface Pending { session: string; id: string; text: string; at: number; reported: boolean; /** a `queued` report was started */ tried?: boolean; /** the first `queued` report: its end comes before any other report of this send */ first?: Promise<unknown> }

export function createQueueClient(deps: QueueDeps) {
  const pending = new Map<string, Pending>() // by id
  let next = 0
  const log = (line: string) => deps.log(`queue: ${line}`)

  const report = async (p: Pending, state: QueueState, reason?: string): Promise<boolean> => {
    try {
      const r = await deps.post('/queue', {
        session: p.session, id: p.id, state, at: p.at,
        preview: p.text.replace(/\s+/g, ' ').trim().slice(0, QUEUE_PREVIEW),
        // the whole text, for a page to put back if the send does not enter
        text: p.text.slice(0, MAX_TEXT),
        ...(reason ? { reason } : {}),
      })
      if (r.status !== 200) throw new Error(`status ${r.status}`)
      return true
    } catch (e) {
      log(`report ${state} id=${p.id} failed: ${String((e as Error)?.message ?? e)}`)
      return false
    }
  }

  /** report the pending sends the daemon has not heard of (it was down, or restarted) */
  const resend = async (except?: string) => {
    for (const p of [...pending.values()]) if (!p.reported && p.id !== except) p.reported = await report(p, 'queued')
  }

  const settle = async (p: Pending, state: 'entered' | 'dropped' | 'failed', reason?: string) => {
    if (!pending.delete(p.id)) return // already settled (the session ended first)
    await p.first // never let `entered` overtake `queued` on the wire
    if (state === 'entered' && !p.tried) return // it entered before anyone could have seen it waiting: nothing to clear
    await report(p, state, reason)
  }

  return {
    /**
     * Follow one submit. `result` is its promise (it settles once Claude has taken the prompt, or it was refused).
     * Returns at once; never throws.
     */
    track(session: string, text: string, result: Promise<unknown>): void {
      const p: Pending = { session, id: `q${Date.now().toString(36)}-${++next}`, text, at: 0, reported: false }
      pending.set(p.id, p)
      p.first = (async () => {
        p.at = await deps.now().catch(() => Date.now())
        if (pending.has(p.id)) { p.tried = true; p.reported = await report(p, 'queued'); void resend(p.id) }
      })().catch(e => log(`track failed: ${String(e)}`))
      Promise.resolve(result).then(
        r => {
          const drop = (r as { drop?: unknown } | undefined | null)?.drop
          return drop ? settle(p, 'dropped', typeof drop === 'string' && drop ? drop.slice(0, 200) : 'dropped') : settle(p, 'entered')
        },
        e => settle(p, 'failed', String((e as Error)?.message ?? e).slice(0, 200)),
      ).catch(e => log(`settle failed: ${String(e)}`))
    },
    /** the session ended or was swapped: what it still had pending will never enter */
    async endSession(session: string): Promise<void> {
      const mine = [...pending.values()].filter(p => p.session === session)
      await Promise.all(mine.map(p => settle(p, 'dropped', 'session ended')))
    },
    pendingIds: (session: string): string[] => [...pending.values()].filter(p => p.session === session).map(p => p.id),
  }
}

export type QueueClient = ReturnType<typeof createQueueClient>
