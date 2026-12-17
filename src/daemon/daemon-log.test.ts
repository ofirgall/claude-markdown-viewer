import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { createDaemonLog } from './daemon-log.ts'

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
