import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { Attachments, AttachmentError, HeicError, SIPS, sipsConverter } from './attachments.ts'
import { SessionStore } from './store.ts'
import * as fx from './attachment-fixtures.ts'
import { asst, user } from './test-fixtures.ts'

let dir: string, store: SessionStore, now: number
const clock = () => now
const body = (b: Buffer, size = 7000) => (async function* () { for (let i = 0; i < b.length; i += size) yield b.subarray(i, i + size) })()
const D = 24 * 3600_000

async function session(id: string) {
  await store.ingest({ session: id, base: 0, from: 0, messages: [user('hi'), asst('hello')] })
}
const make = (o: ConstructorParameters<typeof Attachments>[1] = {}) => new Attachments(store, { now: clock, ...o })
const files = (sid: string) => fs.readdirSync(path.join(store.dir(sid), 'attachments')).sort()

beforeEach(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-att-'))
  store = new SessionStore({ root: path.join(dir, 'sessions') })
  now = 1_000_000_000_000
  await session('s1')
})
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }))

describe('2.1 storage', () => {
  it('stores a file content-addressed in the session directory with private modes', async () => {
    const a = make()
    const r = await a.put('s1', 'Screen Shot.png', body(fx.png(4, 3)))
    expect(r).toMatchObject({ name: 'Screen Shot.png', kind: 'image', mediaType: 'image/png', width: 4, height: 3 })
    expect(r.id).toMatch(/^[0-9a-f]{32}$/)
    const file = path.join(store.dir('s1'), 'attachments', `${r.id}.png`)
    expect(fs.readFileSync(file)).toEqual(fx.png(4, 3))
    expect(a.pathOf('s1', r)).toBe(file)
    expect(fs.statSync(file).mode & 0o777).toBe(0o600)
    expect(fs.statSync(path.join(store.dir('s1'), 'attachments')).mode & 0o777).toBe(0o700)
    expect(fs.statSync(path.join(store.dir('s1'), 'attachments', 'manifest.json')).mode & 0o777).toBe(0o600)
    expect(files('s1')).toEqual([`${r.id}.png`, 'manifest.json'])
    expect((await a.get('s1', r.id))?.entry).toMatchObject({ id: r.id, uploadedAt: now })
  })

  it('same bytes twice: one file and the same id', async () => {
    const a = make()
    const r1 = await a.put('s1', 'a.png', body(fx.png()))
    now += 1000
    const r2 = await a.put('s1', 'b.png', body(fx.png()))
    expect(r2.id).toBe(r1.id)
    expect(files('s1')).toHaveLength(2) // the file and manifest.json
    expect((await a.get('s1', r1.id))!.entry).toMatchObject({ name: 'a.png', uploadedAt: now })
  })

  it('a hostile name is sanitized and the path stays inside the directory', async () => {
    const a = make()
    const r = await a.put('s1', '../../.ssh/authorized_keys', body(fx.log()))
    expect(r.name).toBe('authorized_keys')
    const got = await a.get('s1', r.id)
    expect(path.dirname(got!.file)).toBe(path.join(store.dir('s1'), 'attachments'))
    expect(files('s1').every(f => !f.includes('ssh'))).toBe(true)
  })

  it('refuses an unknown session and stores nothing', async () => {
    await expect(make().put('nope', 'a.png', body(fx.png()))).rejects.toMatchObject({ status: 404, code: 'not_found' })
    expect(fs.existsSync(path.join(store.dir('nope'), 'attachments'))).toBe(false)
  })

  it('refuses a file over the limit, naming it, and a session over its quota; nothing is left behind', async () => {
    const a = make({ limits: { file: 1000, session: 3000 } })
    const big = Buffer.alloc(1001, 0x61)
    await expect(a.put('s1', 'big.txt', body(big, 100))).rejects.toMatchObject({ status: 413, code: 'too_large', reason: 'file_limit' })
    expect(files('s1')).toEqual([])
    for (const c of ['a', 'b', 'c']) await a.put('s1', `${c}.txt`, body(Buffer.alloc(900, c.charCodeAt(0))))
    await expect(a.put('s1', 'd.txt', body(Buffer.alloc(900, 0x64)))).rejects.toMatchObject({ status: 413, code: 'quota' })
    expect(files('s1')).toHaveLength(4) // three files and the manifest
    // the same bytes as one already stored are not counted again
    await expect(a.put('s1', 'a2.txt', body(Buffer.alloc(900, 0x61)))).resolves.toBeTruthy()
  })

  it('a refused kind stores nothing', async () => {
    const a = make()
    const e = await a.put('s1', 'photo.jpg', body(fx.machO())).catch(x => x)
    expect(e).toBeInstanceOf(AttachmentError)
    expect(e).toMatchObject({ status: 415, code: 'unsupported', reason: 'binary' })
    expect(files('s1')).toEqual([])
  })

  it('resolve finds this session\'s ids, in order and without repeats, and refuses others', async () => {
    const a = make()
    await session('s2')
    const x = await a.put('s1', 'x.png', body(fx.png(2, 2)))
    const y = await a.put('s1', 'y.txt', body(fx.log()))
    const z = await a.put('s2', 'z.png', body(fx.png(9, 9)))
    expect((await a.resolve('s1', [y.id, x.id, y.id])).map(e => e.name)).toEqual(['y.txt', 'x.png'])
    await expect(a.resolve('s1', [x.id, z.id])).rejects.toMatchObject({ status: 400, reason: 'unknown_attachment' })
  })
})

describe('2.3 HEIC fallback', () => {
  it('stores the converted JPEG under the jpg name', async () => {
    const a = make({ convertHeic: async () => fx.jpeg(10, 20) })
    const r = await a.put('s1', 'IMG_0412.HEIC', body(fx.heic()))
    expect(r).toMatchObject({ name: 'IMG_0412.jpg', mediaType: 'image/jpeg', width: 10, height: 20 })
    expect(files('s1')).toEqual([`${r.id}.jpg`, 'manifest.json'])
  })
  it('absent converter: 415 "HEIC is not supported here"', async () => {
    const a = make({ convertHeic: async () => { throw new HeicError('absent') } })
    await expect(a.put('s1', 'a.heic', body(fx.heic()))).rejects.toMatchObject({ status: 415, message: 'HEIC is not supported here.', reason: 'heic_unsupported' })
    expect(files('s1')).toEqual([])
  })
  it('a timeout, or output that is not a JPEG, is refused', async () => {
    await expect(make({ convertHeic: async () => { throw new HeicError('timeout') } }).put('s1', 'a.heic', body(fx.heic()))).rejects.toMatchObject({ status: 415, reason: 'heic_failed' })
    await expect(make({ convertHeic: async () => fx.log() }).put('s1', 'a.heic', body(fx.heic()))).rejects.toMatchObject({ status: 415, reason: 'heic_failed' })
    expect(files('s1')).toEqual([])
  })
  it('sips: a missing binary is "absent", a hang is killed after the timeout', async () => {
    await expect(sipsConverter('/nonexistent/sips')(fx.heic())).rejects.toMatchObject({ why: 'absent' })
    const sleeper = path.join(dir, 'sleep.sh')
    fs.writeFileSync(sleeper, '#!/bin/sh\nsleep 5\n', { mode: 0o755 })
    await expect(sipsConverter(sleeper, 150)(fx.heic())).rejects.toMatchObject({ why: 'timeout' })
  })
  it.runIf(fs.existsSync(SIPS))('macOS: one real conversion of a fixture HEIC', async () => {
    const src = path.join(dir, 'fixture.png'), out = path.join(dir, 'fixture.heic')
    fs.writeFileSync(src, fx.png(64, 48))
    try { execFileSync(SIPS, ['-s', 'format', 'heic', src, '--out', out], { stdio: 'ignore' }) } catch { return } // this sips cannot write HEIC
    if (!fs.existsSync(out)) return
    const a = make()
    const r = await a.put('s1', 'fixture.heic', body(fs.readFileSync(out)))
    expect(r).toMatchObject({ name: 'fixture.jpg', mediaType: 'image/jpeg', width: 64, height: 48 })
  })
})

describe('2.5 retention sweep', () => {
  const put = (a: Attachments, sid: string, n: number, size = 100) => a.put(sid, `f${n}.txt`, body(Buffer.alloc(size, 0x30 + n)))

  it('removes an unsent file after 24 h and keeps it before', async () => {
    const a = make()
    const r = await put(a, 's1', 1)
    now += 23 * 3600_000
    await a.sweep()
    expect(await a.get('s1', r.id)).toBeDefined()
    now += 2 * 3600_000
    await a.sweep()
    expect(await a.get('s1', r.id)).toBeUndefined()
    expect(files('s1')).toEqual(['manifest.json'])
  })

  it('keeps a sent file 30 days after its last send', async () => {
    const a = make()
    const r = await put(a, 's1', 1)
    await a.markSent('s1', [r.id])
    now += 29 * D
    await a.sweep()
    expect(await a.get('s1', r.id)).toBeDefined()
    now += 2 * D
    await a.sweep()
    expect(await a.get('s1', r.id)).toBeUndefined()
  })

  it('above the global cap removes the oldest sent first, never an unsent one', async () => {
    const a = make({ limits: { global: 250 } })
    await session('s2')
    const one = await put(a, 's1', 1), two = await put(a, 's2', 2), three = await put(a, 's1', 3), unsent = await put(a, 's2', 4)
    await a.markSent('s1', [one.id]); now += 1000
    await a.markSent('s2', [two.id]); now += 1000
    await a.markSent('s1', [three.id])
    await a.sweep() // 400 B stored, cap 250: the two oldest sent go
    expect(await a.get('s1', one.id)).toBeUndefined()
    expect(await a.get('s2', two.id)).toBeUndefined()
    expect(await a.get('s1', three.id)).toBeDefined()
    expect(await a.get('s2', unsent.id)).toBeDefined()
  })

  it('removes orphans, entries whose file is gone, and old temp files only', async () => {
    const a = make()
    const r = await put(a, 's1', 1)
    const d = path.join(store.dir('s1'), 'attachments')
    fs.writeFileSync(path.join(d, 'f'.repeat(32) + '.png'), 'orphan')
    const oldTmp = path.join(d, '.tmp-old'), freshTmp = path.join(d, '.tmp-fresh')
    fs.writeFileSync(oldTmp, 'x'); fs.writeFileSync(freshTmp, 'x')
    const past = new Date(now - 2 * 3600_000)
    fs.utimesSync(oldTmp, past, past)
    fs.utimesSync(freshTmp, new Date(now), new Date(now))
    const gone = await put(a, 's1', 2)
    fs.rmSync(a.pathOf('s1', gone))
    await a.sweep()
    expect(files('s1')).toEqual(['.tmp-fresh', `${r.id}.txt`, 'manifest.json'].sort())
    expect(await a.get('s1', gone.id)).toBeUndefined()
    expect(JSON.parse(fs.readFileSync(path.join(d, 'manifest.json'), 'utf8')).entries).toHaveLength(1)
  })

  it('a session without attachments is left alone', async () => {
    await make().sweep()
    expect(fs.existsSync(path.join(store.dir('s1'), 'attachments'))).toBe(false)
  })
})
