import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Transport } from '../data/transport'
import { MEDIA_MAX, getMedia, mediaSize, peekMedia, resetMedia } from './media'

const id = (n: number) => n.toString(16).padStart(32, '0')

function fakeTransport(status: (path: string) => number = () => 200) {
  const paths: string[] = []
  const t: Transport = {
    fetch: async path => {
      paths.push(path)
      const s = status(path)
      return s === 200 ? new Response(new Blob(['bytes:' + path], { type: 'image/png' })) : new Response('{"error":"not_found"}', { status: s })
    },
    events: () => () => {},
  }
  return { t, paths }
}

let made: string[]
let revoked: string[]
beforeEach(() => {
  made = []
  revoked = []
  let n = 0
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => { const u = `blob:test/${++n}`; made.push(u); return u })
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(u => { revoked.push(u) })
})
afterEach(() => { resetMedia(); vi.restoreAllMocks() })

describe('media.ts (U11)', () => {
  it('fetches attachments/<id> through the transport and reuses the object URL', async () => {
    const { t, paths } = fakeTransport()
    const a = await getMedia(t, id(1))
    const b = await getMedia(t, id(1))
    expect(paths).toEqual([`attachments/${id(1)}`])
    expect(a.state).toBe('ready')
    expect(b).toEqual(a)
    if (a.state === 'ready') expect(await a.blob.text()).toBe(`bytes:attachments/${id(1)}`)
    expect(made).toHaveLength(1)
  })

  it('shares one request between concurrent callers', async () => {
    const { t, paths } = fakeTransport()
    const [a, b] = await Promise.all([getMedia(t, id(2)), getMedia(t, id(2))])
    expect(paths).toHaveLength(1)
    expect(a).toEqual(b)
  })

  it(`keeps at most ${MEDIA_MAX} URLs, revoking the least recently used`, async () => {
    const { t, paths } = fakeTransport()
    for (let i = 0; i < MEDIA_MAX; i++) await getMedia(t, id(i))
    expect(revoked).toEqual([])
    peekMedia(id(0)) // used again: now the newest
    await getMedia(t, id(100))
    expect(mediaSize()).toBe(MEDIA_MAX)
    expect(revoked).toEqual([made[1]]) // id(1) was the oldest
    expect(peekMedia(id(1))).toBeUndefined()
    expect(peekMedia(id(0))?.state).toBe('ready')
    await getMedia(t, id(1)) // evicted: fetched again
    expect(paths.filter(p => p.endsWith(id(1)))).toHaveLength(2)
  })

  it('a 404 is "missing" and is not asked again; another failure rejects and is retried', async () => {
    let fail = 500
    const { t, paths } = fakeTransport(p => (p.endsWith(id(7)) ? 404 : fail))
    expect(await getMedia(t, id(7))).toEqual({ state: 'missing' })
    expect(await getMedia(t, id(7))).toEqual({ state: 'missing' })
    expect(paths.filter(p => p.endsWith(id(7)))).toHaveLength(1)
    await expect(getMedia(t, id(8))).rejects.toThrow(/500/)
    fail = 200
    expect((await getMedia(t, id(8))).state).toBe('ready')
    expect(made).toHaveLength(1)
  })

  it('reset revokes every URL and forgets missing ids', async () => {
    const { t, paths } = fakeTransport(p => (p.endsWith(id(9)) ? 404 : 200))
    await getMedia(t, id(1))
    await getMedia(t, id(2))
    await getMedia(t, id(9))
    resetMedia()
    expect(revoked.sort()).toEqual([...made].sort())
    expect(mediaSize()).toBe(0)
    expect(peekMedia(id(9))).toBeUndefined()
    await getMedia(t, id(1))
    expect(paths.filter(p => p.endsWith(id(1)))).toHaveLength(2)
  })
})
