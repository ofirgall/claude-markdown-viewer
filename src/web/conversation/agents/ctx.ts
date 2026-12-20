// What a row inside the agent view needs from it (U3, U5): rows past the inline limit open the nested agent in the same view, and the
// view's own scroller is the one "Show earlier steps" keeps still.
import { createContext, useContext } from 'solid-js'

export interface AgentViewCtx {
  /** open `agent` in the view, keeping the current one on the stack */
  push(agent: string): void
  scroller(): HTMLElement
}
export const AgentViewContext = createContext<AgentViewCtx>()
export const useAgentView = (): AgentViewCtx | undefined => useContext(AgentViewContext)
