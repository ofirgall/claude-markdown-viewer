// The permission mode by keys (composer-controls D4): Claude Code has no API to set the session's mode, so the mod
// presses Shift+Tab (`backtab`, agents-bridge protocol minor 2) one press at a time through `agent.keys`, and waits for
// the engine's `state.set` of `engine/mode` after every press. The order of the cycle is never assumed: each press is
// judged by the mode the engine reports. Spikes 1.2 and 1.4 (design.md): it cycles in vim INSERT and NORMAL, a press
// takes 9-45 ms to show, so 1.5 s is ample.
//
// Whether a switch may be pressed at all (waiting, the busy rule, confirmation) is decided before this runs
// (controls.ts, with `modePathAllowed`); this module only presses and observes.
import type { Mode } from '../src/shared/controls-protocol'

// (src/shared/prompt-protocol.ts AGENT_KEYS; the `backtab` key needs minor 2)
const AGENT_KEYS = 'agent.keys'
export const BACKTAB_MINOR = 2
/** wait for the engine to report the mode after one press */
export const PRESS_TIMEOUT_MS = 1500
/** a cycle holds at most 5 modes; more presses than this can't reach anything a full turn would not */
export const MAX_PRESSES = 6

export interface ModeKeyDeps {
  /** the session's agents-bridge key; without one nothing can be pressed */
  agent: () => string | undefined
  /** the protocol version the bridge said hello with; undefined while not connected */
  version: () => { major: number; minor: number } | undefined
  /** the bridge's rpc over its live connection (bridge-client.ts `rpc`); throws when not connected */
  rpc: (op: string, args: unknown) => Promise<{ ok: boolean; result?: unknown; error?: { code?: string; message?: string; data?: unknown } }>
  /** resolves after `ms`, rejects at `signal` */
  sleep: (ms: number, signal: AbortSignal) => Promise<void>
  log: (line: string) => void
}

export type ModeSwitch =
  | { ok: true; mode: Mode; presses: number }
  /** `mode_unavailable`: the cycle does not hold the target here (the mode reported last is `mode`); `unsupported`: the bridge cannot press it; `unavailable`: the bridge failed */
  | { ok: false; code: 'mode_unavailable' | 'unsupported' | 'unavailable'; message: string; mode: Mode; presses: number }

export function createModeKeys(deps: ModeKeyDeps) {
  const listeners = new Set<(m: Mode) => void>()
  const log = (line: string) => deps.log(`mode: ${line}`)

  return {
    /** Whether the mode can be pressed: an agent key and a bridge at protocol major 1, minor >= 2 (the `backtab` key). */
    supported(): boolean {
      const v = deps.version()
      return !!deps.agent() && !!v && v.major === 1 && v.minor >= BACKTAB_MINOR
    },

    /** The engine reported the mode (`state.set` of `engine/mode`, or a read). */
    noteMode(m: Mode): void { for (const l of [...listeners]) l(m) },

    /**
     * Press Shift+Tab from mode `start` until the engine reports `target`. Stops at the target; when a press changes
     * nothing within PRESS_TIMEOUT_MS; when the mode is back at `start` (the target is not in this session's cycle);
     * and after MAX_PRESSES. Never throws.
     */
    async switchTo(start: Mode, target: Mode): Promise<ModeSwitch> {
      const agent = deps.agent()
      if (!agent) return { ok: false, code: 'unsupported', message: 'no agent key', mode: start, presses: 0 }
      const seen: Mode[] = [] // reported before the wait began: never missed
      let wake: (() => void) | undefined
      const listen = (m: Mode) => { seen.push(m); wake?.() }
      listeners.add(listen)
      let mode = start
      let presses = 0
      const nextChange = async (): Promise<Mode | undefined> => {
        const stop = new AbortController()
        try {
          for (;;) {
            while (seen.length) { const m = seen.shift()!; if (m !== mode) return m }
            const woke = new Promise<'change'>(r => { wake = () => r('change') })
            const timer = deps.sleep(PRESS_TIMEOUT_MS, stop.signal).then(() => 'timeout' as const, () => 'timeout' as const)
            if ((await Promise.race([woke, timer])) === 'timeout') {
              while (seen.length) { const m = seen.shift()!; if (m !== mode) return m } // one that landed as the timer ran out
              return undefined
            }
          }
        } finally { stop.abort(); wake = undefined }
      }
      try {
        while (mode !== target) {
          if (presses >= MAX_PRESSES) return { ok: false, code: 'mode_unavailable', message: `${MAX_PRESSES} presses did not reach ${target}`, mode, presses }
          presses++
          let r: Awaited<ReturnType<ModeKeyDeps['rpc']>>
          try { r = await deps.rpc(AGENT_KEYS, { agent, keys: [{ key: 'backtab' }] }) } catch (e) {
            return { ok: false, code: 'unavailable', message: `the bridge was not reachable: ${String((e as Error)?.message ?? e)}`, mode, presses }
          }
          if (!r.ok) {
            const code = r.error?.code === 'unsupported' || r.error?.code === 'no_driver' ? 'unsupported' : 'unavailable'
            return { ok: false, code, message: `agent.keys refused: ${r.error?.code ?? ''} ${r.error?.message ?? ''}`.trim(), mode, presses }
          }
          const next = await nextChange()
          if (next === undefined) {
            log(`press ${presses} changed nothing within ${PRESS_TIMEOUT_MS} ms (mode ${mode}, target ${target})`)
            return { ok: false, code: 'mode_unavailable', message: 'Shift+Tab changed nothing', mode, presses }
          }
          mode = next
          if (mode !== target && mode === start) {
            return { ok: false, code: 'mode_unavailable', message: `${target} is not in this session's cycle`, mode, presses }
          }
        }
        return { ok: true, mode, presses }
      } finally {
        listeners.delete(listen)
      }
    },
  }
}

export type ModeKeys = ReturnType<typeof createModeKeys>
