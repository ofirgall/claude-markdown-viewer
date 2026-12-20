// Read of the session's own attachments without a permission dialog (prompt-attachments D2, tasks 4.1).
// Attachments live in `<sessionsRoot>/<session id>/attachments/` (outside the workspace, so Read would ask).
// The decision is pure over injected effects: the root (the daemon's /health `sessionsRoot`) and `realpath`.
//   - a path that cannot be inside the directory by its spelling never costs a file-system call
//   - the real path (links resolved) must lie inside the session's own directory: other sessions, links out, `..` pass on
//   - the ceiling `deny` passes on; a deny of the engine's verdict stands (see `settle`)

export interface AttachmentReadDeps {
  sessionId: () => string
  /** the daemon's sessionsRoot, undefined when not known (daemon down, older daemon) */
  root: () => Promise<string | undefined>
  /** the real path (no links), undefined when it does not resolve */
  realpath: (path: string) => Promise<string | undefined>
}

const trimSlash = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p)

/** `real` (already resolved) is a file under `<root>/<sid>/attachments/`, no `..` left in it */
export function isInside(real: string, root: string, sid: string): boolean {
  if (!sid || /[\\/]/.test(sid) || sid === '.' || sid === '..') return false
  const dir = `${trimSlash(root)}/${sid}/attachments/`
  return real.startsWith(dir) && real.length > dir.length && !real.slice(dir.length).split('/').some(s => s === '..' || s === '.' || s === '')
}

/** cheap prefilter on the spelling: the path names this session's attachments directory somewhere */
export const mayBeAttachment = (path: unknown, sid: string): path is string =>
  typeof path === 'string' && path.startsWith('/') && !!sid && path.includes(`/${sid}/attachments/`)

export function createAttachmentRead(d: AttachmentReadDeps) {
  const ownFile = async (path: unknown): Promise<boolean> => {
    const sid = d.sessionId()
    if (!mayBeAttachment(path, sid)) return false
    const root = await d.root()
    if (!root || !root.startsWith('/')) return false
    const [real, realRoot] = await Promise.all([d.realpath(path), d.realpath(root)])
    return !!real && !!realRoot && isInside(real, realRoot, sid)
  }
  return {
    ownFile,
    /**
     * The tool.check answer for a Read: undefined → pass on (`next(e)`). Otherwise `settle(v)` turns the engine's verdict
     * (`next(e)`) into ours: a deny and an ask a plugin made stay, everything else is allowed.
     */
    async decide(e: { input?: unknown; ceiling?: string }): Promise<(<V extends { decision?: string; plugin?: string }>(verdict: V) => V | { decision: 'allow'; reason: string }) | undefined> {
      if (e.ceiling === 'deny') return undefined
      const file = (e.input as { file_path?: unknown } | undefined)?.file_path
      let own = false
      try { own = await ownFile(file) } catch { return undefined }
      if (!own) return undefined
      return v => (v?.decision === 'deny' || (v?.decision === 'ask' && v.plugin) ? v : { decision: 'allow' as const, reason: 'markdown-preview attachment' })
    },
  }
}
