// Markdown worker: marked + highlight.js off the main thread.
// request {id, md, opts:{demote}} -> response {id, blocks:[{key, html, kind}]}
// request {kind:'diff', id, lang, hunks} -> response {kind:'diff', id, rows} (change-review U8)
import { renderBlocks, LruCache } from './blocks'
import { highlightDiff } from './diff'
import type { WorkerRequest, WorkerResponse } from './protocol'

const cache = new LruCache()

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const req = e.data
  let res: WorkerResponse
  if (req.kind === 'diff') {
    try {
      res = { kind: 'diff', id: req.id, rows: highlightDiff(req.hunks, req.lang, req.maxRows) }
    } catch (err) {
      res = { kind: 'diff', id: req.id, rows: [], error: String(err) }
    }
  } else {
    const { id, md, opts } = req
    try {
      res = { id, blocks: renderBlocks(md, opts, cache) }
    } catch (err) {
      res = { id, blocks: [], error: String(err) }
    }
  }
  ;(self as unknown as Worker).postMessage(res)
}
export {}
