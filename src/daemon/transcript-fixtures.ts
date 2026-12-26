// Made-up transcript rows in the shape Claude Code 2.1.358 writes (terminal-prompt-images design, Context).
import { png } from './attachment-fixtures.ts'

export const image = (bytes: Buffer = png()) => ({ type: 'image', source: { type: 'base64', media_type: 'image/png', data: bytes.toString('base64') } })
export const text = (t: string) => ({ type: 'text', text: t })

type Extra = Record<string, unknown>
export const userRow = (content: unknown, extra: Extra = {}) => ({ parentUuid: null, isSidechain: false, promptId: 'p1', type: 'user', message: { role: 'user', content }, ...extra })
/** a typed prompt with pasted images */
export const pasted = (prompt: string, images: Buffer[], ids?: number[], extra: Extra = {}) =>
  userRow([text(prompt), ...images.map(b => image(b))], { ...(ids ? { imagePasteIds: ids } : {}), ...extra })
export const companion = (images: Buffer[], extra: Extra = {}) => userRow(images.map(b => image(b)), { isMeta: true, ...extra })
export const reply = (t = 'ok') => ({ isSidechain: false, type: 'assistant', message: { role: 'assistant', content: [text(t)] } })
export const meta = () => ({ type: 'attachment', isSidechain: false, attachment: { type: 'environment' } })

export const jsonl = (rows: readonly object[]) => rows.map(r => `${JSON.stringify(r)}\n`).join('')
