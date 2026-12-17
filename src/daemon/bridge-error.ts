// A failure with an agents-bridge error code (SPEC 8.4), thrown by the bridge client and any prompt backend.
import type { ErrorCode, ProtoError } from '../shared/prompt-protocol.ts'

export class BridgeError extends Error {
  // no parameter properties: the daemon also runs as plain TypeScript under node's strip-only mode
  readonly code: ErrorCode
  readonly data?: unknown
  constructor(code: ErrorCode, message: string, data?: unknown) { super(message); this.code = code; this.data = data }
  static from(e: ProtoError): BridgeError { return new BridgeError(e.code, e.message, e.data) }
}
