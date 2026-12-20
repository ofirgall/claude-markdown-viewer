// An open edit call's diff in the conversation (change-review U4, spec "Edit calls show their diff"). The data is the
// call's `EditChange` blob (content-addressed, immutable, already cached and forwarded by hosts), so the live turn needs no
// revision handling. A done edit call without a recorded change (a turn stored before the feature), or a blob of another
// version, takes its entry from the turn's `changes/t/<n>` answer. At most 120 lines show, unified, without context
// expansion; the rest is one step away in the review.
import { For, Match, Show, Switch, createMemo, createResource } from 'solid-js'
import type { Call, EditChange, EditEntry, Hunk } from '../../../shared/model'
import { fetchBlob } from '../data/blobs'
import { changesFor } from '../data/changes'
import { useTransport } from '../data/transport'
import { relPath } from '../files'
import { DiffBody } from './DiffBody'
import { editMarkers } from './FileDiff'
import { openReview } from './state'

/** Lines an inline diff renders before "N more lines · Open in review". */
export const INLINE_LINES = 120

export interface InlineCtx {
  /** the call's turn, and its rev when sealed (the fallback fetch is then immutable) */
  n: number
  rev?: number
  workspace?: string
  /** the call is in this agent's steps (subagent-view U16): the fallback is the agent's changes, and the review opens on its part */
  agent?: string
  /** the agent's rev, when it is sealed */
  agentRev?: number
}

interface Loaded { path: string; edit: EditEntry; hunks: Hunk[] }
type Answer = { ok: true; v: Loaded } | { ok: false; why: string; path?: string }

/** The first `max` rows of `hunks` (a `\` note line is not a row), and how many rows were left out. */
export function cutHunks(hunks: Hunk[], max: number): { hunks: Hunk[]; more: number } {
  const out: Hunk[] = []
  let left = max, more = 0
  for (const h of hunks) {
    if (left <= 0) { more += h.lines.filter(l => l[0] !== '\\').length; continue }
    const lines: string[] = []
    let lastIn = false
    for (const l of h.lines) {
      if (l[0] === '\\') { if (lastIn) lines.push(l); continue }
      lastIn = left > 0
      if (lastIn) { lines.push(l); left-- } else more++
    }
    out.push({ ...h, lines })
  }
  return { hunks: out, more }
}

const isChange = (v: unknown): v is EditChange => {
  const c = v as EditChange | null
  return !!c && c.v === 1 && typeof c.path === 'string' && Array.isArray(c.hunks) && c.hunks.every(h => Array.isArray(h?.lines))
}

export function InlineDiff(p: { session: string; call: Call; ctx: InlineCtx }) {
  const transport = useTransport()
  const fromTurn = async (): Promise<Answer> => {
    const c = changesFor(transport)
    const r = p.ctx.agent
      ? await c.agentChanges(p.ctx.agent, p.ctx.agentRev).then(x => (x.ok ? { ok: true as const, data: { files: x.data.runs.flatMap(r => r.files) } } : x))
      : await c.turnChanges(p.ctx.n, p.ctx.rev)
    if (!r.ok) return { ok: false, why: r.kind === 'unavailable' ? 'The diff is not available through this app version.' : 'The diff could not be loaded.' }
    for (const f of r.data.files) {
      const e = f.edits.find(x => x.call === p.call.id)
      if (!e) continue
      if (e.omitted || !e.hunks) return { ok: false, why: 'This edit is too large to show here.', path: f.path }
      return { ok: true, v: { path: f.path, edit: e, hunks: e.hunks } }
    }
    return { ok: false, why: 'No change was recorded for this call.' }
  }
  const [answer] = createResource(() => p.call.change?.ref ?? `turn:${p.ctx.n}:${p.call.id}`, async (): Promise<Answer> => {
    const ref = p.call.change?.ref
    if (!ref) return fromTurn()
    try {
      const b = await fetchBlob(transport, p.session, ref)
      if (b.truncated !== null) return { ok: false, why: 'This edit is too large to show here.' }
      const c: unknown = JSON.parse(b.text)
      if (!isChange(c)) return fromTurn() // another version of the record: the turn's answer has it
      return { ok: true, v: { path: c.path, edit: { ...c, hunks: c.hunks }, hunks: c.hunks } }
    } catch {
      return { ok: false, why: 'The diff could not be loaded.' }
    }
  })
  const shown = createMemo(() => { const a = answer(); return a?.ok ? cutHunks(a.v.hunks, INLINE_LINES) : null })
  const path = () => { const a = answer(); return a ? (a.ok ? a.v.path : a.path) : undefined }
  const open = () => openReview({ scope: `t:${p.ctx.n}`, ...(path() ? { path: path() } : {}), call: p.call.id, ...(p.ctx.agent ? { agent: p.ctx.agent } : {}) })
  const openBtn = (label = 'Open in review') => (
    <button type="button" class="call-review" data-testid="call-open-review" title={path() ? `Review ${relPath(p.ctx.workspace, path()!)} in this turn's changes` : 'Review this turn\'s changes'} onClick={open}>{label}</button>
  )
  return (
    <div class="inline-diff" data-testid="inline-diff">
      <Switch fallback={<div class="call-loading">Loading…</div>}>
        <Match when={answer() && !answer()!.ok && (answer() as { why: string })}>
          {a => <div class="call-loading" data-testid="inline-diff-failed">{a().why} {openBtn()}</div>}
        </Match>
        <Match when={answer()?.ok && (answer() as { v: Loaded }).v}>
          {v => (
            <>
              <Show when={editMarkers(v().edit).length}>
                <div class="inline-markers"><For each={editMarkers(v().edit)}>{m => <span class="rv-marker" title={m.why} data-testid="rv-marker">{m.text}</span>}</For></div>
              </Show>
              <Show when={v().hunks.length} fallback={<div class="call-loading">No lines changed.</div>}>
                <DiffBody class="inline" input={{
                  hunks: shown()!.hunks, located: v().edit.located, path: v().path, mode: 'unified', expandable: false,
                  rows: INLINE_LINES + 1, sig: `inline:${p.call.change?.ref ?? p.call.id}`,
                }} />
              </Show>
              <div class="inline-foot">
                <Show when={shown()!.more > 0}><span data-testid="inline-more">{shown()!.more.toLocaleString('en-US')} more line{shown()!.more === 1 ? '' : 's'} · </span></Show>
                {openBtn()}
              </div>
            </>
          )}
        </Match>
      </Switch>
    </div>
  )
}
