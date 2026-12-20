// The composer's attachment list (prompt-attachments 6.3): transitions, the retry policy, abort, limits, the reload copy and
// the "attaching unavailable" flag, with a fake transport and fake timers.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Transport, UploadOptions } from '../data/transport'
import { BACKOFF_MS, classify, uploadFile } from './upload'
import {
  CONCURRENCY, FILE_LIMIT, MAX_ATTACHMENTS, addFiles, addReady, busy, canAttach, chips, clearAttachments, count, hasFailed, initAttachments,
  live, noteProtocol, notes, readyIds, refusal, remove, resetAttachments, retry, setAttachmentDeps, stateText, unavailable,
} from './state'

const hex = (n: number) => n.toString(16).padStart(32, '0')

interface Call { path: string; body: Blob; o: UploadOptions; resolve(r: Response): void; reject(e: unknown): void }
function fakeTransport(o: { upload?: boolean; fetch?: (p: string) => Promise<Response> } = {}) {
  const calls: Call[] = []
  const t: Transport = {
    fetch: o.fetch ?? (async () => new Response('x', { status: 200 })),
    events: () => () => {},
    ...(o.upload === false ? {} : {
      upload: (path: string, body: Blob, uo: UploadOptions = {}) => new Promise<Response>((resolve, reject) => {
        const c: Call = { path, body, o: uo, resolve, reject }
        calls.push(c)
        uo.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
      }),
    }),
  }
  return { t, calls }
}
const created = (id: number, name: string, kind = 'image', size = 10) =>
  new Response(JSON.stringify({ id: hex(id), name, kind, mediaType: kind === 'pdf' ? 'application/pdf' : 'image/png', size }), { status: 201 })
const file = (name: string, type: string, size = 10) => new File([new Uint8Array(size)], name, { type })
const flush = async () => { for (let i = 0; i < 6; i++) await Promise.resolve() }

const store = new Map<string, string>()
const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) }
const revoked: string[] = []
let urls = 0

beforeEach(() => {
  vi.useFakeTimers()
  store.clear(); revoked.length = 0
  setAttachmentDeps({
    prepare: async (f, name) => ({ blob: f, name, encoded: false }),
    storage: () => storage,
    objectUrl: () => `blob:${++urls}`,
    revoke: u => void revoked.push(u),
    now: () => new Date(2026, 0, 1, 9, 5, 7),
  })
})
afterEach(() => { resetAttachments(); vi.useRealTimers() })

function start(o: Parameters<typeof fakeTransport>[0] = {}, sid = 's1') {
  const f = fakeTransport(o)
  initAttachments(sid, f.t)
  noteProtocol({ major: 1, minor: 2 })
  return f
}

describe('availability (U2)', () => {
  it('needs transport.upload and protocol 1.2', () => {
    const f = fakeTransport({ upload: false })
    initAttachments('s1', f.t)
    noteProtocol({ major: 1, minor: 2 })
    expect(canAttach()).toBe(false)
    resetAttachments()
    initAttachments('s1', fakeTransport().t)
    noteProtocol({ major: 1, minor: 1 })
    expect(canAttach()).toBe(false)
    noteProtocol({ major: 1, minor: 2 }) // latched: the first protocol seen decides
    expect(canAttach()).toBe(false)
    resetAttachments()
    start()
    expect(canAttach()).toBe(true)
  })
  it('a 404 on an upload withdraws attaching and fails the chip without Retry; adding then does nothing', async () => {
    const { calls } = start()
    addFiles([file('a.png', 'image/png')])
    await flush()
    calls[0]!.resolve(new Response('{"error":"not_found"}', { status: 404 }))
    await flush()
    expect(unavailable()).toBe(true)
    expect(canAttach()).toBe(false)
    expect(chips()[0]).toMatchObject({ state: 'failed', retryable: false, reason: "attaching isn't available here" })
    expect(addFiles([file('b.png', 'image/png')])).toBe(0)
    expect(count()).toBe(1)
  })
})

describe('transitions', () => {
  it('preparing → uploading with progress → ready, announced, persisted', async () => {
    const { calls } = start()
    addFiles([file('wiring.png', 'image/png', 100)])
    expect(chips()[0]).toMatchObject({ name: 'wiring.png', kind: 'image', state: 'preparing' })
    expect(live()).toContain('wiring.png attached')
    expect(busy()).toBe(true)
    await flush()
    expect(calls).toHaveLength(1)
    expect(calls[0]!.path).toBe('attachments?name=wiring.png')
    expect(chips()[0]!.state).toBe('uploading')
    calls[0]!.o.onProgress!(40, 100)
    expect(stateText(chips()[0]!)).toBe('uploading 40 percent')
    calls[0]!.resolve(created(1, 'wiring.png', 'image', 100))
    await flush()
    expect(chips()[0]).toMatchObject({ state: 'ready', att: { id: hex(1), name: 'wiring.png' } })
    expect(readyIds()).toEqual([hex(1)])
    expect(busy()).toBe(false)
    expect(live()).toContain('wiring.png uploaded')
    expect(JSON.parse(store.get('mdp:att:s1')!)).toEqual([{ id: hex(1), name: 'wiring.png', kind: 'image', mediaType: 'image/png', size: 100 }])
  })

  it('the daemon\'s name replaces the chosen one (HEIC → .jpg)', async () => {
    const { calls } = start()
    addFiles([file('IMG_1.HEIC', '')])
    await flush()
    calls[0]!.resolve(created(2, 'IMG_1.jpg'))
    await flush()
    expect(chips()[0]!.name).toBe('IMG_1.jpg')
  })

  it('three uploads at once; the rest wait as preparing', async () => {
    const { calls } = start()
    addFiles([1, 2, 3, 4, 5].map(i => file(`f${i}.log`, 'text/plain')))
    for (let i = 0; i < 10; i++) await flush()
    expect(calls).toHaveLength(CONCURRENCY)
    expect(chips().map(c => c.state)).toEqual(['uploading', 'uploading', 'uploading', 'preparing', 'preparing'])
    calls[0]!.resolve(created(1, 'f1.log', 'text'))
    for (let i = 0; i < 4; i++) await flush()
    expect(calls).toHaveLength(4)
  })

  it('a pasted image is named by the time', () => {
    start()
    addFiles([file('image.png', 'image/png')], { pasted: true })
    expect(chips()[0]!.name).toBe('Pasted image 09.05.07.png')
  })
})

describe('retry policy (U5)', () => {
  it('network errors are retried twice with 1 s and 3 s backoff, then fail with Retry; Retry re-sends the same bytes', async () => {
    const { calls } = start()
    addFiles([file('a.png', 'image/png')])
    await flush()
    calls[0]!.reject(new TypeError('offline'))
    await flush()
    expect(chips()[0]!.state).toBe('uploading') // waiting for the retry
    await vi.advanceTimersByTimeAsync(BACKOFF_MS[0] - 1)
    expect(calls).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(calls).toHaveLength(2)
    calls[1]!.resolve(new Response('{}', { status: 503 }))
    await flush()
    await vi.advanceTimersByTimeAsync(BACKOFF_MS[1])
    expect(calls).toHaveLength(3)
    calls[2]!.reject(new TypeError('offline'))
    await flush()
    expect(chips()[0]).toMatchObject({ state: 'failed', retryable: true, reason: "the viewer couldn't be reached" })
    expect(hasFailed()).toBe(true)
    expect(live()).toContain('a.png failed')
    retry(chips()[0]!.key)
    await flush()
    expect(calls).toHaveLength(4)
    expect(calls[3]!.body).toBe(calls[0]!.body)
    calls[3]!.resolve(created(1, 'a.png'))
    await flush()
    expect(chips()[0]!.state).toBe('ready')
    expect(hasFailed()).toBe(false)
  })

  it.each([[400, 'bad_request', undefined], [413, 'too_large', 'file_limit'], [415, 'unsupported', 'binary']])('%i fails at once with removal only', async (status, error, reason) => {
    const { calls } = start()
    addFiles([file('a.bin.png', 'image/png')])
    await flush()
    calls[0]!.resolve(new Response(JSON.stringify({ error, message: 'Refused.', ...(reason ? { reason } : {}) }), { status }))
    await flush()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(calls).toHaveLength(1)
    expect(chips()[0]).toMatchObject({ state: 'failed', retryable: false })
    retry(chips()[0]!.key)
    await flush()
    expect(calls).toHaveLength(1)
  })

  it('classify names the daemon\'s reasons', () => {
    expect(classify(415, { error: 'unsupported', reason: 'heic_unsupported' }).reason).toBe("HEIC isn't supported here")
    expect(classify(413, { error: 'quota', reason: 'session_quota' }).reason).toContain('200 MB')
    expect(classify(500, {}).retryable).toBe(true)
  })

  it('uploadFile without transport.upload is unavailable', async () => {
    expect(await uploadFile({ fetch: async () => new Response(''), events: () => () => {} }, new Blob([]), 'a')).toMatchObject({ ok: false, unavailable: true })
  })
})

describe('remove (abort)', () => {
  it('removing mid-upload aborts the request, releases the thumbnail and leaves no id', async () => {
    setAttachmentDeps({
      prepare: async (f, name) => ({ blob: f, name, encoded: true, thumb: new Blob(['t']) }),
      storage: () => storage, objectUrl: () => 'blob:thumb', revoke: u => void revoked.push(u),
    })
    const { calls } = start()
    addFiles([file('a.png', 'image/png')])
    await flush()
    const signal = calls[0]!.o.signal!
    remove(chips()[0]!.key)
    expect(signal.aborted).toBe(true)
    expect(count()).toBe(0)
    expect(revoked).toEqual(['blob:thumb'])
    expect(live()).toContain('a.png removed')
    await flush()
    expect(readyIds()).toEqual([])
  })
  it('removing while preparing: the prepared file never uploads', async () => {
    let done!: () => void
    setAttachmentDeps({ prepare: (f, name) => new Promise(r => { done = () => r({ blob: f, name, encoded: false }) }), storage: () => storage })
    const { calls } = start()
    addFiles([file('a.png', 'image/png')])
    remove(chips()[0]!.key)
    done()
    await flush()
    expect(calls).toHaveLength(0)
  })
})

describe('limits (U6)', () => {
  it('at most 10: the extra files are not added and one note says how many', () => {
    start()
    addFiles(Array.from({ length: 8 }, (_, i) => file(`p${i}.png`, 'image/png')))
    addFiles(Array.from({ length: 4 }, (_, i) => file(`q${i}.png`, 'image/png')))
    expect(count()).toBe(MAX_ATTACHMENTS)
    expect(notes()).toEqual(['2 files were not added: a prompt takes at most 10 attachments'])
    vi.advanceTimersByTime(8000)
    expect(notes()).toEqual([])
  })
  it('videos, audio, archives, Office files and disk images are refused by name or type; big non-images by size', () => {
    expect(refusal({ name: 'clip.mov', type: 'video/quicktime', size: 1 })).toBe("videos can't be attached")
    expect(refusal({ name: 'a.mp3', type: '', size: 1 })).toBe("audio can't be attached")
    expect(refusal({ name: 'a.zip', type: 'application/zip', size: 1 })).toBe("archives can't be attached")
    expect(refusal({ name: 'a.docx', type: '', size: 1 })).toContain('Office')
    expect(refusal({ name: 'a.dmg', type: '', size: 1 })).toBeDefined()
    expect(refusal({ name: 'big.pdf', type: 'application/pdf', size: FILE_LIMIT + 1 })).toBe('larger than the 20 MB limit')
    expect(refusal({ name: 'big.jpg', type: 'image/jpeg', size: FILE_LIMIT + 1 })).toBeUndefined() // checked after preparation
    expect(refusal({ name: 'server', type: '', size: 10 })).toBeUndefined()
    start()
    addFiles([file('clip.mp4', 'video/mp4')])
    expect(count()).toBe(0)
    expect(notes()).toEqual(["clip.mp4 — videos can't be attached"])
  })
  it('an image still over 20 MiB after preparation is taken out with a note, without uploading', async () => {
    setAttachmentDeps({ prepare: async (_f, name) => ({ blob: { size: FILE_LIMIT + 1 } as Blob, name, encoded: true }), storage: () => storage })
    const { calls } = start()
    addFiles([file('huge.png', 'image/png')])
    await flush()
    expect(count()).toBe(0)
    expect(calls).toHaveLength(0)
    expect(notes()).toEqual(['huge.png — larger than the 20 MB limit'])
  })
  it('folders from a drop are named', () => {
    start()
    addFiles([], { folders: ['photos'] })
    expect(notes()).toEqual(["photos — folders can't be attached"])
  })
})

describe('reload copy and restore (U8, U10)', () => {
  const att = (n: number, kind: 'image' | 'pdf' = 'pdf') => ({ id: hex(n), name: `f${n}.${kind === 'pdf' ? 'pdf' : 'png'}`, kind, mediaType: kind === 'pdf' ? 'application/pdf' : 'image/png', size: 5 })

  it('restores the ready ones on init and drops a stored id that answers 404, silently', async () => {
    store.set('mdp:att:s1', JSON.stringify([att(1), att(2, 'image'), { id: 'bad' }]))
    const fetched: string[] = []
    start({ fetch: async p => { fetched.push(p); return p.endsWith(hex(1)) ? new Response('{}', { status: 404 }) : new Response(new Blob(['img'])) } })
    expect(chips().map(c => c.name)).toEqual(['f1.pdf', 'f2.png'])
    await vi.waitFor(() => expect(chips()[0]?.thumb).toBeDefined())
    expect(fetched.sort()).toEqual([`attachments/${hex(1)}`, `attachments/${hex(2)}`])
    expect(chips().map(c => c.name)).toEqual(['f2.png'])
    expect(chips()[0]!.thumb).toMatch(/^blob:/)
    expect(JSON.parse(store.get('mdp:att:s1')!)).toHaveLength(1)
    expect(live()).toBe('')
  })

  it('another session has its own copy', () => {
    store.set('mdp:att:s1', JSON.stringify([att(1)]))
    start({}, 's2')
    expect(count()).toBe(0)
  })

  it('addReady puts sent attachments back with no upload; clear empties the list and the copy', async () => {
    const { calls } = start()
    addReady([att(3), att(4, 'image')])
    expect(chips().map(c => c.state)).toEqual(['ready', 'ready'])
    expect(readyIds()).toEqual([hex(3), hex(4)])
    expect(calls).toHaveLength(0)
    expect(store.has('mdp:att:s1')).toBe(true)
    clearAttachments()
    expect(count()).toBe(0)
    expect(store.has('mdp:att:s1')).toBe(false)
  })

  it('reset (unmount) aborts uploads and keeps the reload copy', async () => {
    const { calls } = start()
    addReady([att(5)])
    addFiles([file('a.png', 'image/png')])
    await flush()
    resetAttachments()
    expect(calls[0]!.o.signal!.aborted).toBe(true)
    expect(count()).toBe(0)
    expect(store.has('mdp:att:s1')).toBe(true)
  })
})
