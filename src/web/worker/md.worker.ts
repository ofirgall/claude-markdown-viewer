// Markdown worker: marked + highlight.js off the main thread.
// request {id, md, opts:{demote}} -> response {id, blocks:[{key, html, kind}]}
import { renderBlocks, LruCache } from './blocks'
import type { MdRequest, MdResponse } from './protocol'

const cache = new LruCache()

self.onmessage = (e: MessageEvent<MdRequest>) => {
  const { id, md, opts } = e.data
  let res: MdResponse
  try {
    res = { id, blocks: renderBlocks(md, opts, cache) }
  } catch (err) {
    res = { id, blocks: [], error: String(err) }
  }
  ;(self as unknown as Worker).postMessage(res)
}
export {}
