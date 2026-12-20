// One file's upload with the retry policy (prompt-attachments UI U5): `transport.upload` is the only way out. Network
// errors and 5xx are tried again twice (after 1 s, then 3 s) before failing with Retry; 400, 413, 415 fail at once with
// removal only; 404 means the route is not there (an older daemon or host): attaching is not available (U2).
import type { Attachment } from '../../../shared/model'
import type { Transport } from '../data/transport'

export const BACKOFF_MS = [1000, 3000] as const

export type Stored = Attachment & { width?: number; height?: number }
export type UploadResult =
  | { ok: true; att: Stored }
  | { ok: false; reason: string; retryable: boolean; /** the upload route is missing: withdraw attaching */ unavailable?: boolean }
  | { ok: false; aborted: true }

const REASONS: Record<string, string> = {
  file_limit: 'larger than the 20 MB limit',
  session_quota: "this session's attachments are full (200 MB)",
  binary: "this kind of file can't be attached",
  utf16: "UTF-16 text isn't supported (save it as UTF-8)",
  empty: 'the file is empty',
  heic_unsupported: "HEIC isn't supported here",
  heic_failed: "the HEIC photo couldn't be converted",
}
export const UNREACHABLE = "the viewer couldn't be reached"
export const NOT_AVAILABLE = "attaching isn't available here"

/** What an answer that is not 201 means for the chip. */
export function classify(status: number, body: { error?: string; message?: string; reason?: string }): Extract<UploadResult, { reason: string }> {
  if (status === 404) return { ok: false, reason: NOT_AVAILABLE, retryable: false, unavailable: true }
  const reason = (body.reason && REASONS[body.reason]) || body.message?.replace(/\.$/, '') || `refused (${status})`
  return { ok: false, reason, retryable: status >= 500 || status === 408 || status === 429 }
}

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError'

const sleep = (ms: number, signal?: AbortSignal) => new Promise<void>((resolve, reject) => {
  if (signal?.aborted) return reject(new DOMException('aborted', 'AbortError'))
  const t = setTimeout(() => { signal?.removeEventListener('abort', stop); resolve() }, ms)
  const stop = () => { clearTimeout(t); reject(new DOMException('aborted', 'AbortError')) }
  signal?.addEventListener('abort', stop, { once: true })
})

export interface UploadOptions {
  signal?: AbortSignal
  onProgress?(sent: number, total: number): void
  /** called before an automatic retry (the chip starts again from 0) */
  onRetry?(attempt: number): void
}

/** Upload `blob` as `name`, retrying network errors and 5xx twice. Never throws. */
export async function uploadFile(t: Transport, blob: Blob, name: string, o: UploadOptions = {}): Promise<UploadResult> {
  if (!t.upload) return { ok: false, reason: NOT_AVAILABLE, retryable: false, unavailable: true }
  for (let attempt = 0; ; attempt++) {
    let fail: Extract<UploadResult, { reason: string }>
    try {
      const r = await t.upload(`attachments?name=${encodeURIComponent(name)}`, blob, { signal: o.signal, onProgress: o.onProgress })
      const body = await r.json().catch(() => ({})) as Record<string, unknown>
      if (r.status === 201 || (r.ok && typeof body.id === 'string')) return { ok: true, att: body as unknown as Stored }
      fail = classify(r.status, body as { error?: string; message?: string; reason?: string })
    } catch (e) {
      if (isAbort(e) || o.signal?.aborted) return { ok: false, aborted: true }
      fail = { ok: false, reason: UNREACHABLE, retryable: true }
    }
    if (!fail.retryable || attempt >= BACKOFF_MS.length) return fail
    try { await sleep(BACKOFF_MS[attempt]!, o.signal) } catch { return { ok: false, aborted: true } }
    o.onRetry?.(attempt + 1)
  }
}
