import { readFile, stat } from 'node:fs/promises'
import type { EditedFile } from '../shared/model.ts'

export const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit'])
export const MD_FILE = /\.(md|markdown|mdx)$/i
export const COPY_MAX = 2_000_000

/** The file an edit tool call changed, if it is one that counts. */
export function editPath(tool: string, input: Record<string, unknown>): string | undefined {
  if (!EDIT_TOOLS.has(tool)) return undefined
  const path = input.file_path ?? input.notebook_path
  return typeof path === 'string' && path ? path : undefined
}

/**
 * Edited files from per-turn edit paths (one entry per successful edit call), in first-edit order. `agents` are the edits of agents'
 * runs, each attributed to the main turn that holds the agent's outermost Agent call (subagent-view D9): within a turn the main
 * conversation's edits come first, then each agent's in the order given. `EditedFile.agents` lists the agents that edited the file.
 */
export function deriveFiles(
  turns: readonly { n: number; editPaths: readonly string[] }[],
  agents: readonly { agent: string; turn: number; editPaths: readonly string[] }[] = [],
): EditedFile[] {
  const files = new Map<string, EditedFile>()
  const add = (path: string, n: number, agent?: string) => {
    const f = files.get(path) ?? { path, turns: [], edits: 0, isMarkdown: MD_FILE.test(path) }
    f.edits++
    if (f.turns.at(-1) !== n) f.turns.push(n)
    if (agent && !(f.agents ??= []).includes(agent)) f.agents.push(agent)
    files.set(path, f)
  }
  for (const t of turns) {
    for (const path of t.editPaths) add(path, t.n)
    for (const a of agents) if (a.turn === t.n) for (const path of a.editPaths) add(path, t.n, a.agent)
  }
  return [...files.values()]
}

/**
 * The content of a Markdown file Claude edited in the session. Only paths in the
 * edited set are served: anything else, a non-Markdown file, a file over 2 MB or
 * an unreadable one gives undefined.
 */
export async function readEditedMarkdown(files: readonly EditedFile[], path: string): Promise<string | undefined> {
  const f = files.find(x => x.path === path)
  if (!f || !f.isMarkdown) return undefined
  try {
    const s = await stat(path)
    if (!s.isFile() || s.size > COPY_MAX) return undefined
    const text = await readFile(path, 'utf8')
    return text.length > COPY_MAX ? undefined : text
  } catch {
    return undefined
  }
}
