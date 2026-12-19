import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { createDaemonLog } from './daemon-log.ts'
import { answerer, baseState, startKit } from './controls-test-kit.ts'

describe('daemon log', () => {
  const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-log-'))

  it('appends timestamped single lines, mode 0600', () => {
    const d = dir()
    const log = createDaemonLog(d, 'daemon', { now: () => new Date('2026-01-02T03:04:05.678Z'), pid: 42 })
    log('connected port=1\nsecond')
    log('hello ok')
    const lines = fs.readFileSync(path.join(d, 'daemon.log'), 'utf8').trimEnd().split('\n')
    expect(lines).toEqual(['2026-01-02T03:04:05.678Z [daemon pid=42] connected port=1 second', '2026-01-02T03:04:05.678Z [daemon pid=42] hello ok'])
    expect(fs.statSync(path.join(d, 'daemon.log')).mode & 0o777).toBe(0o600)
  })

  it('rotates to daemon.log.1 at the cap', () => {
    const d = dir()
    const log = createDaemonLog(d, 't', { maxBytes: 200 })
    for (let i = 0; i < 10; i++) log(`line ${i} ${'x'.repeat(40)}`)
    expect(fs.existsSync(path.join(d, 'daemon.log.1'))).toBe(true)
    expect(fs.statSync(path.join(d, 'daemon.log')).size).toBeLessThanOrEqual(200)
  })

  it('never throws', () => {
    const f = path.join(dir(), 'file')
    fs.writeFileSync(f, '')
    expect(() => createDaemonLog(path.join(f, 'sub'), 't')('x')).not.toThrow()
  })
})

describe('daemon log: control requests (composer-controls 6.3)', () => {
  it('logs a confirmed bypass with the mode before and after and the surface; an effort or Stop line holds no prompt text', async () => {
    const k = await startKit({ timeoutMs: 400 })
    try {
      const m = k.mod()
      await m.opened
      await k.sock('POST', '/controls', { session: 's1', state: baseState() })
      answerer(k, m, l => ({
        ok: true, result: l.op === 'stop' ? 'stopped' : 'done',
        ...(l.op === 'mode' ? { state: baseState({ rev: 2, mode: { value: 'bypassPermissions', offered: ['default', 'acceptEdits', 'plan', 'bypassPermissions'], switchable: 'keys' } }) } : {}),
      }))
      const secret = 'PROMPT-TEXT-SECRET'
      await k.call('POST', '/api/s/s1/controls', { body: { key: 'mode', value: 'bypassPermissions', confirm: true, from: 'phone' } })
      await k.call('POST', '/api/s/s1/controls', { body: { key: 'effort', value: 'low', from: 'desktop', text: secret } })
      await k.call('POST', '/api/s/s1/stop', { body: { from: 'desktop', text: secret } })
      await k.call('POST', '/api/s/s1/controls', { body: { key: 'mode', value: 'auto' } }) // refused before relaying
      const lines = k.logged.filter(l => l.startsWith('control '))
      const bypass = lines.find(l => l.startsWith('control mode value=bypassPermissions'))!
      expect(bypass).toMatch(/confirm=true from=phone session=s1 mode=default->bypassPermissions result=done in \d+ ms/)
      expect(lines.find(l => l.startsWith('control effort'))).toMatch(/^control effort from=desktop session=s1 result=done in \d+ ms$/)
      expect(lines.find(l => l.startsWith('control stop'))).toMatch(/^control stop from=desktop session=s1 result=stopped in \d+ ms$/)
      expect(lines.find(l => l.startsWith('control mode value=auto'))).toContain('result=refused:confirm_required')
      expect(k.logged.join('\n')).not.toContain(secret)
    } finally { await k.close() }
  })
})
