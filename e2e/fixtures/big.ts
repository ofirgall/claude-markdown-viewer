// Large deterministic sessions for the list tests and the scroll spike.
import type { SessionMessage } from '../../src/shared/messages'
import { asst, tool, user } from './index'

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const WORDS = 'render list scroll turn prompt section height anchor viewport mount observer cache stable sticky follow daemon index block diff patch worker markdown stream session token offset layout paint frame'.split(' ')

function sentence(r: () => number, n: number): string {
  const w: string[] = []
  for (let i = 0; i < n; i++) w.push(WORDS[Math.floor(r() * WORDS.length)]!)
  const s = w.join(' ')
  return s[0]!.toUpperCase() + s.slice(1) + '.'
}

function paragraph(r: () => number): string {
  const n = 3 + Math.floor(r() * 5)
  return Array.from({ length: n }, () => sentence(r, 8 + Math.floor(r() * 14))).join(' ')
}

function codeFence(r: () => number, lines: number, tag: number): string {
  const out = ['```ts']
  for (let i = 0; i < lines; i++) {
    out.push(`export function step${tag}_${i}(input: Record<string, number>, key = '${WORDS[Math.floor(r() * WORDS.length)]}'): number { return (input[key] ?? ${i}) * ${tag + 1} }`)
  }
  out.push('```')
  return out.join('\n')
}

const MERMAID = (tag: number) => '```mermaid\ngraph TD\n  A[Start ' + tag + '] --> B{Cached?}\n  B -- yes --> C[Reuse]\n  B -- no --> D[Measure]\n  D --> C\n```'

function reply(r: () => number, turn: number, k: number): string {
  const parts: string[] = []
  if (k === 0) parts.push(`## Plan for turn ${turn}`)
  const paras = 3 + Math.floor(r() * 6)
  for (let i = 0; i < paras; i++) {
    parts.push(paragraph(r))
    if (r() < 0.3) parts.push(['- ' + sentence(r, 6), '- ' + sentence(r, 7), '- ' + sentence(r, 5)].join('\n'))
    if (r() < 0.25) parts.push(codeFence(r, 8 + Math.floor(r() * 30), turn * 10 + i))
    if (r() < 0.08) parts.push(MERMAID(turn))
    if (r() < 0.1) parts.push('| name | value |\n|---|---|\n| a | 1 |\n| b | 2 |')
  }
  return parts.join('\n\n')
}

/** `turns` turns of long replies, many tool calls, code and some Mermaid: about 30 KB of Markdown per turn at the default. */
export function bigSession(turns = 60, seed = 7, scale = 0.8): SessionMessage[] {
  const r = rng(seed)
  const msgs: SessionMessage[] = []
  for (let t = 1; t <= turns; t++) {
    const lines = 1 + Math.floor(r() * 9)
    msgs.push(user(Array.from({ length: lines }, (_, i) => `Turn ${t} line ${i + 1}: ${sentence(r, 6 + Math.floor(r() * 8))}`).join('\n')))
    const rounds = Math.max(1, Math.round((3 + Math.floor(r() * 4)) * scale))
    for (let k = 0; k < rounds; k++) {
      const calls = Array.from({ length: 1 + Math.floor(r() * 4) }, (_, c) => {
        const id = `t${t}-${k}-${c}`
        return tool(id, c % 2 ? 'Read' : 'Bash', c % 2 ? { file_path: `/repo/src/file${c}.ts` } : { command: `ls -la src/${c}` }, 'x'.repeat(200 + Math.floor(r() * 600)))
      })
      msgs.push(asst(reply(r, t, k), ...calls))
    }
  }
  return msgs
}

/** Many small turns (one short reply each) for bounded-mount tests. */
export function manyTurns(turns = 500): SessionMessage[] {
  const msgs: SessionMessage[] = []
  for (let t = 1; t <= turns; t++) {
    msgs.push(user(`question ${t}`))
    msgs.push(asst(`Answer ${t}.\n\nA second paragraph for turn ${t} so the turn has some height.`))
  }
  return msgs
}

/** Push in slices so one ingest body stays small. */
export async function pushAll(p: { append(m: SessionMessage[], extra?: object): Promise<unknown> }, msgs: SessionMessage[], slice = 40, extra: object = {}) {
  for (let i = 0; i < msgs.length; i += slice) await p.append(msgs.slice(i, i + slice), i === 0 ? extra : {})
}

export const bytes = (msgs: SessionMessage[]) => Buffer.byteLength(JSON.stringify(msgs))
