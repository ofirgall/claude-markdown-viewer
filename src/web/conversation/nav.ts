// Navigation API of the conversation list, for the header, the turns panel, the pill and the keymap (group 10).
// The list registers its controller on mount; calls before that are ignored.
import { follow, setFollowSignal } from './ui'

export interface ScrollOpts {
  behavior?: 'auto' | 'smooth'
}
export interface TurnScrollOpts extends ScrollOpts {
  /** 'start' (default): the turn's prompt just under the header, shown in full. 'end': its last line at the bottom of the screen. */
  align?: 'start' | 'end'
}

export interface ListNav {
  scrollToTurn(n: number, o?: TurnScrollOpts): void
  scrollToEnd(o?: ScrollOpts): void
  scrollToTop(o?: ScrollOpts): void
  /** Number of turns in the list. */
  count(): number
  /** Mark the scroll about to happen as the reader's own (keys/wheel drivers): moving away from the end turns follow off. */
  userScroll(): void
  /** Follow off by the reader's choice (button, key): stays off until they scroll back to the end themselves. */
  stopFollow(): void
  /** Keep turns `from`..`to` rendered (rendering the ones that are not) until the next `hold` or `release`. */
  hold(from: number, to: number): Promise<void>
  release(): void
}

let impl: ListNav | undefined
export const registerList = (n: ListNav | undefined): void => { impl = n }

/** Go to turn `n` (clamped to the list). Turns follow off; reaching the end turns it back on. */
export function scrollToTurn(n: number, o?: TurnScrollOpts): void {
  if (!impl) return
  impl.scrollToTurn(Math.min(Math.max(1, Math.round(n)), Math.max(1, impl.count())), o)
}
/** Scroll to the end of the newest turn and turn follow on. */
export const scrollToEnd = (o?: ScrollOpts): void => impl?.scrollToEnd(o)
/** Scroll to the top of the conversation (follow off). */
export const scrollToTop = (o?: ScrollOpts): void => impl?.scrollToTop(o)
/** Follow on scrolls to the end; follow off just stops following. */
export function setFollow(on: boolean): void {
  if (on) scrollToEnd()
  else if (impl) impl.stopFollow()
  else setFollowSignal(false)
}
export const toggleFollow = (): void => setFollow(!follow())
/** Call right before moving the page from a key or pointer driver of your own (e.g. the j/k rAF scroller), so the move counts as the reader's: moving up turns follow off. */
export const userScroll = (): void => impl?.userScroll()
export const holdTurns = (from: number, to: number): Promise<void> => impl?.hold(from, to) ?? Promise.resolve()
export const releaseTurns = (): void => impl?.release()
export const turnTotal = (): number => impl?.count() ?? 0
