// The document's state: GET /api/f/<hash>, refetched on `doc`/`gone` events and whenever the stream (re)connects.
import { createSignal } from 'solid-js'

export interface DocData { path: string; name: string; md: string; gone: boolean; snapshot: boolean }
export type Status = 'connecting' | 'live' | 'offline'

export function createDocument(hash: string) {
  const [doc, setDoc] = createSignal<DocData | null>(null)
  const [error, setError] = createSignal<string | null>(null)
  const [status, setStatus] = createSignal<Status>('connecting')
  const base = `/api/f/${encodeURIComponent(hash)}`

  let inflight = false, again = false
  async function load() {
    // one request at a time; events arriving meanwhile cause one more read
    if (inflight) { again = true; return }
    inflight = true
    try {
      do {
        again = false
        const r = await fetch(base, { cache: 'no-cache' })
        if (r.status === 404) { setError('This document is not known to the preview. Open it again with mdp.'); continue }
        if (!r.ok) { setError(`Could not load the document (${r.status}).`); continue }
        const d = (await r.json()) as DocData
        setError(null)
        const cur = doc()
        if (!cur || cur.md !== d.md || cur.gone !== d.gone || cur.name !== d.name) setDoc(d)
      } while (again)
    } catch { /* offline: the stream reconnects and loads again */ } finally { inflight = false }
  }

  let assets: string | undefined
  const es = new EventSource(`${base}/events`)
  es.onopen = () => { setStatus('live'); void load() }
  es.onerror = () => setStatus(es.readyState === EventSource.CLOSED ? 'offline' : 'connecting')
  es.addEventListener('version', e => {
    const h = (JSON.parse((e as MessageEvent<string>).data) as { assets: string }).assets
    if (assets === undefined) assets = h
    else if (assets !== h) location.reload() // the plugin was upgraded
  })
  for (const n of ['doc', 'gone']) es.addEventListener(n, () => void load())
  void load()

  return { doc, error, status, close: () => es.close() }
}
export type DocumentState = ReturnType<typeof createDocument>
