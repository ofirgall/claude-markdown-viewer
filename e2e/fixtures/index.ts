// Ingest payload builders for the page tests (message builders come from the daemon's own fixtures).
import type { IngestBody, SessionMeta } from '../../src/shared/model'
import type { SessionMessage } from '../../src/shared/messages'
import { asst, results, tool, user } from '../../src/daemon/test-fixtures'
import type { DaemonHandle } from '../daemon'

export { asst, results, tool, user }

export const META: SessionMeta = {
  title: 'Fixture conversation',
  id: 'abcdef12-3456-7890-abcd-ef1234567890',
  workspace: '/home/me/projects/fixture-repo',
  branch: 'feature/header-test',
  repoUrl: 'https://github.com/acme/fixture-repo',
  pr: { number: 42, title: 'Add the header', url: 'https://github.com/acme/fixture-repo/pull/42', state: 'OPEN' },
}

/** Three turns: prose, a tool call, a diagram-free answer. The last turn is the live one. */
export const BASIC: SessionMessage[] = [
  user('first question'),
  asst('# Answer one\n\nSome **bold** text.'),
  user('second question'),
  asst('Running a command.', tool('t1', 'Bash', { command: 'ls' }, 'a.txt')),
  asst('Done: `a.txt` exists.'),
  user('third question'),
  asst('Live answer.'),
]

/** Keeps the seq the daemon acknowledged, so successive pushes line up (base = last seq). */
export class Pusher {
  seq = 0
  sent = 0
  constructor(readonly d: DaemonHandle, readonly session: string) {}
  async push(messages: SessionMessage[], extra: Partial<IngestBody> = {}, from = this.sent) {
    const r = await this.d.push({ session: this.session, base: this.seq, from, messages, ...extra } satisfies IngestBody)
    if (r.status !== 200) throw new Error(`ingest ${r.status}: ${JSON.stringify(r.body)}`)
    this.seq = r.body.seq
    this.sent = from + messages.length
    return r.body
  }
  /** Append messages after those already sent. */
  append(messages: SessionMessage[], extra: Partial<IngestBody> = {}) { return this.push(messages, extra) }
  /** After a daemon restart the acknowledged seq is read from the daemon's reply, so nothing to reset. */
}
