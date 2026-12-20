import { describe, expect, it } from 'vitest'
import { createAttachmentRead, isInside, mayBeAttachment } from './attachment-read'

const ROOT = '/data/sessions'
const SID = 'abc-123'
const OWN = `${ROOT}/${SID}/attachments/0123456789abcdef0123456789abcdef.png`

// a fake file system: `links` maps a path to its real path, everything else is its own real path unless missing
function rig(opts: { links?: Record<string, string>; missing?: string[]; root?: string | undefined; sid?: string } = {}) {
  const calls = { root: 0, realpath: [] as string[] }
  const deps = {
    sessionId: () => opts.sid ?? SID,
    root: async () => { calls.root++; return 'root' in opts ? opts.root : ROOT },
    realpath: async (p: string) => { calls.realpath.push(p); return opts.missing?.includes(p) ? undefined : (opts.links?.[p] ?? p) },
  }
  return { hook: createAttachmentRead(deps), calls }
}
const verdictOf = async (r: ReturnType<typeof rig>, e: any, engine: any = { decision: 'ask' }) => {
  const settle = await r.hook.decide(e)
  return settle ? settle(engine) : 'next'
}
const read = (file_path: unknown, ceiling?: string) => ({ tool: 'Read', input: { file_path }, ...(ceiling ? { ceiling } : {}) })

describe('isInside / mayBeAttachment', () => {
  it('accepts a file directly in the session directory only', () => {
    expect(isInside(OWN, ROOT, SID)).toBe(true)
    expect(isInside(`${ROOT}/${SID}/attachments/`, ROOT, SID)).toBe(false)
    expect(isInside(`${ROOT}/${SID}/attachments`, ROOT, SID)).toBe(false)
    expect(isInside(`${ROOT}/${SID}/manifest.json`, ROOT, SID)).toBe(false)
    expect(isInside(`${ROOT}/${SID}-2/attachments/a.png`, ROOT, SID)).toBe(false)
    expect(isInside(`${ROOT}/other/attachments/a.png`, ROOT, SID)).toBe(false)
    expect(isInside(`${ROOT}/${SID}/attachments/../x`, ROOT, SID)).toBe(false)
    expect(isInside(OWN, `${ROOT}/`, SID)).toBe(true)
  })
  it('refuses a session id that is a path', () => {
    for (const sid of ['', '.', '..', 'a/b', '..\\x']) expect(isInside(`${ROOT}/${sid}/attachments/a.png`, ROOT, sid)).toBe(false)
  })
  it('prefilters on the spelling', () => {
    expect(mayBeAttachment(OWN, SID)).toBe(true)
    expect(mayBeAttachment('relative/abc-123/attachments/x', SID)).toBe(false)
    expect(mayBeAttachment('/etc/passwd', SID)).toBe(false)
    expect(mayBeAttachment(undefined, SID)).toBe(false)
    expect(mayBeAttachment(OWN, '')).toBe(false)
  })
})

describe('Read of the session\'s attachments (tool.check)', () => {
  it('allows its own attachment, naming the reason', async () => {
    expect(await verdictOf(rig(), read(OWN))).toEqual({ decision: 'allow', reason: 'markdown-preview attachment' })
  })
  it('allows when the engine said allow too, and when the root itself is behind a link', async () => {
    expect(await verdictOf(rig(), read(OWN), { decision: 'allow' })).toMatchObject({ decision: 'allow' })
    const r = rig({ links: { [ROOT]: '/private/data/sessions', [OWN]: `/private/data/sessions/${SID}/attachments/0123456789abcdef0123456789abcdef.png` } })
    expect(await verdictOf(r, read(OWN))).toMatchObject({ decision: 'allow' })
  })
  it('passes on another session\'s attachment', async () => {
    expect(await verdictOf(rig(), read(`${ROOT}/other/attachments/0123456789abcdef0123456789abcdef.png`))).toBe('next')
  })
  it('passes on a link out of the directory', async () => {
    expect(await verdictOf(rig({ links: { [OWN]: '/Users/me/.ssh/id_rsa' } }), read(OWN))).toBe('next')
  })
  it('passes on a link to another session\'s file', async () => {
    expect(await verdictOf(rig({ links: { [OWN]: `${ROOT}/other/attachments/x.png` } }), read(OWN))).toBe('next')
  })
  it('passes on `..` segments that leave the directory, resolved or not', async () => {
    const sneaky = `${ROOT}/${SID}/attachments/../../other/attachments/x.png`
    expect(await verdictOf(rig(), read(sneaky))).toBe('next') // spelled as is: not inside
    expect(await verdictOf(rig({ links: { [sneaky]: `${ROOT}/other/attachments/x.png` } }), read(sneaky))).toBe('next')
    expect(await verdictOf(rig({ links: { [sneaky]: '/etc/passwd' } }), read(`${ROOT}/${SID}/attachments/../../../../etc/passwd`))).toBe('next')
  })
  it('passes on the ceiling deny, without any file-system call', async () => {
    const r = rig()
    expect(await verdictOf(r, read(OWN, 'deny'))).toBe('next')
    expect(r.calls.realpath).toEqual([])
    expect(await verdictOf(rig(), read(OWN, 'ask'))).toMatchObject({ decision: 'allow' })
  })
  it('keeps the engine\'s deny, and an ask another plugin made', async () => {
    expect(await verdictOf(rig(), read(OWN), { decision: 'deny', reason: 'rule', rule: 'Read(/data/**)' })).toMatchObject({ decision: 'deny', rule: 'Read(/data/**)' })
    expect(await verdictOf(rig(), read(OWN), { decision: 'ask', plugin: 'guard' })).toMatchObject({ decision: 'ask', plugin: 'guard' })
  })
  it('passes on without a root (daemon down or older), a file that does not resolve, or a failing lookup', async () => {
    expect(await verdictOf(rig({ root: undefined }), read(OWN))).toBe('next')
    expect(await verdictOf(rig({ root: 'relative' }), read(OWN))).toBe('next')
    expect(await verdictOf(rig({ missing: [OWN] }), read(OWN))).toBe('next')
    const boom = createAttachmentRead({ sessionId: () => SID, root: async () => { throw new Error('down') }, realpath: async p => p })
    expect(await boom.decide(read(OWN))).toBeUndefined()
  })
  it('does not even ask for the root on a path elsewhere, a missing file_path, or before the session is known', async () => {
    const r = rig()
    for (const p of ['/etc/passwd', undefined, 42, 'notes.md']) expect(await verdictOf(r, read(p))).toBe('next')
    expect(r.calls.root).toBe(0)
    expect(await verdictOf(rig({ sid: '' }), read(OWN))).toBe('next')
  })
})
