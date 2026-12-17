// The composer spec's stand-ins for an agent plugin and an editor client, driven through the bridge stub
// (e2e/bridge-stub.ts, openspec prompt-bridge D8): registering ops for `session:<id>` is what a plugin's
// `plugin.register` does, a write by someone else is what an editor client's `draft.put` does.
import { NO_OPS, type BridgeStub } from './bridge-stub'
import type { ErrorCode, Op, OpsInfo } from '../src/shared/prompt-protocol'

export interface StubPlugin {
  /** what the agent was asked to send, in order */
  readonly calls: { op: string; args: { text: string } }[]
  /** the next submit or steer fails with this bridge error */
  failNext(code: ErrorCode, message?: string): void
  /** the agent exits: its ops are gone */
  close(): void
}

export const sessionAgent = (id: string) => `session:${id}`

export function stubPlugin(stub: BridgeStub, sessionId: string, ops: Op[] = ['read', 'fill', 'submit']): StubPlugin {
  const key = sessionAgent(sessionId)
  const info: OpsInfo = { ...NO_OPS }
  for (const o of ops) info[o] = 'plugin'
  stub.setOps(key, info)
  return {
    get calls() { return stub.sent.filter(s => stub.canonical(s.agent) === stub.canonical(key)).map(s => ({ op: s.op, args: { text: s.text } })) },
    failNext: (code, message) => stub.failNext(code, message),
    close: () => stub.setOps(key, NO_OPS),
  }
}

export interface EditorClient {
  get(): { text: string; rev: number }
  put(text: string): void
}

export function editorClient(stub: BridgeStub, sessionId: string): EditorClient {
  const key = sessionAgent(sessionId)
  return { get: () => stub.draft(key), put: text => stub.write(key, text, 'editor') }
}
