// Edit calls as the mod mirrors them: Claude Code's stored result record next to the call (change-review D2).
import { structuredPatch } from 'diff'
import type { ToolUseSummary } from '../shared/messages.ts'

export const patchOf = (a: string, b: string) => structuredPatch('f', 'f', a, b, undefined, undefined, { context: 3 }).hunks

/** An Edit that succeeded: `orig` is the file before, `next` after; the patch is what Claude Code records (jsdiff, 3 lines of context). */
export const editCall = (id: string, path: string, orig: string | null, next: string, extra: Record<string, unknown> = {}): ToolUseSummary => ({
  tool_use_id: id, tool: 'Edit', input: { file_path: path, old_string: 'old', new_string: 'new' },
  text: `The file ${path} has been updated successfully.`,
  result: { filePath: path, structuredPatch: patchOf(orig ?? '', next), originalFile: orig, userModified: false, ...extra },
})

/** A Write: a create (originalFile null, empty patch, `content`) or an update (with the patch). */
export const writeCall = (id: string, path: string, orig: string | null, content: string, extra: Record<string, unknown> = {}): ToolUseSummary => ({
  tool_use_id: id, tool: 'Write', input: { file_path: path, content },
  text: orig === null ? `File created successfully at: ${path}` : `The file ${path} has been updated.`,
  result: orig === null
    ? { type: 'create', filePath: path, content, structuredPatch: [], originalFile: null, ...extra }
    : { type: 'update', filePath: path, content, structuredPatch: patchOf(orig, content), originalFile: orig, ...extra },
})

/** `n` lines "line 1\n" .. "line n\n" */
export const lines = (n: number, tag = 'line') => Array.from({ length: n }, (_, i) => `${tag} ${i + 1}\n`).join('')
