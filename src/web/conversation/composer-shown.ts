// Whether the page has a composer: a reachable agent (the prompt field), or a session whose controls work without one (U14: Stop and
// the chips). The status line, the agents indicator and the notes row move into it, and stand on their own without it.
import { canControl, showStop } from './controls/state'
import { reachable } from './draft'

export const composerShown = (): boolean => reachable() || canControl() || showStop()
