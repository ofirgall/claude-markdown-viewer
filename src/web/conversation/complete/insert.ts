// The text a completion writes (composer-controls U10, U11; prompt-completion "Mention form"). Pure.

/** `@path`, `@dir/`, or `@"path"` when the path holds whitespace or quotes (as Claude Code's own prompt writes it). */
export function mention(path: string, dir = false, open = false): string {
  const p = dir && !path.endsWith('/') ? `${path}/` : path
  if (!/[\s"']/.test(p)) return `@${p}`
  // a directory being walked keeps its quote open, so the next query goes on inside it
  return open ? `@"${p}` : `@"${p}"`
}

export interface Edit { text: string; caret: number }

/**
 * Replace [from, to) of `text` with `insert`. With `space`, a space follows the insertion, unless the text already goes on with
 * whitespace (then the caret steps over it). The caret ends after the inserted text and its space.
 */
export function replaceWord(text: string, from: number, to: number, insert: string, space = true): Edit {
  const rest = text.slice(to)
  if (!space) return { text: text.slice(0, from) + insert + rest, caret: from + insert.length }
  if (/^\s/.test(rest)) return { text: text.slice(0, from) + insert + rest, caret: from + insert.length + 1 }
  return { text: text.slice(0, from) + insert + ' ' + rest, caret: from + insert.length + 1 }
}

/** Choosing a command: `/name ` with the caret after the space. */
export const insertCommand = (text: string, to: number, name: string): Edit => replaceWord(text, 0, to, `/${name}`)

/** Choosing a path: a file is the mention and a space; a directory is `@dir/` with no space, so the list goes on inside it. */
export function insertPath(text: string, from: number, to: number, path: string, dir: boolean): Edit {
  if (dir) return replaceWord(text, from, to, mention(path, true, true), false)
  return replaceWord(text, from, to, mention(path))
}
