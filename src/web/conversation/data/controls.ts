// The session's controls as a page keeps them (composer-controls 10.1): from the index and from `controls` events, and from the
// state a control answer carries. Pure, so the merge rule is tested without a store.
import type { ControlsView, PublicControlsState } from '../../../shared/controls-protocol'

/**
 * The view to keep when `next` arrives over `cur`.
 * - Unavailable (or the first view) is always taken: the mod is gone, or this is all there is.
 * - Available with no state yet (the mod connected, no report) keeps an available state already held.
 * - Available with a state replaces one only when its `rev` is not older: a replayed or late event never undoes a newer answer.
 * - A view that turns available again after being unavailable is taken whatever its rev (a restarted mod counts from 1).
 * - Revs are compared within one control stream only (`epoch`, the daemon's name for it): a view of a newer stream is taken whatever
 *   its rev, even when no unavailable view came in between (the mod restarted and its stream replaced the old one), and a view of an
 *   older stream (a late answer) is dropped.
 */
export function mergeControls(cur: ControlsView | null, next: ControlsView): ControlsView {
  if (!cur || !next.available || !cur.available) return next
  const ce = epochOf(cur), ne = epochOf(next)
  if (ce !== undefined && ne !== undefined && ne !== ce) return ne > ce ? next : cur
  if (!next.state) return cur.state ? cur : next
  if (cur.state && next.state.rev < cur.state.rev) return cur
  return next
}

const epochOf = (v: ControlsView): number | undefined => v.epoch ?? v.state?.epoch

/** A control answer's `state` applied over the view: only while available, and only when not older. */
export function mergeAnswerState(cur: ControlsView | null, st: PublicControlsState): ControlsView | null {
  if (!cur?.available) return cur
  return mergeControls(cur, { available: true, ...(st.epoch !== undefined ? { epoch: st.epoch } : {}), state: st })
}
