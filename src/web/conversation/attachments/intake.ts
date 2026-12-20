// Files from a paste or a drop (prompt-attachments UI U7). Pure over DataTransfer, so the composer and the drop target
// share the rules: a paste that carries formatted text is text (a spreadsheet or a document copy carries a picture of
// itself too); a drop that holds a folder names it so the composer can say folders can't be attached.

/** A drag that carries files (not text or a link dragged inside the page). */
export const isFileDrag = (dt: DataTransfer | null): boolean => !!dt && [...dt.types].includes('Files')

/** The files to attach from a paste, or null when the paste is text (no files, or formatted text alongside them). */
export function pastedFiles(dt: DataTransfer | null): File[] | null {
  if (!dt) return null
  const types = [...dt.types]
  if (types.includes('text/html') || types.includes('text/rtf')) return null
  const files = [...dt.files]
  if (!files.length) {
    // some browsers list a pasted image only among the items
    for (const it of [...dt.items]) if (it.kind === 'file') { const f = it.getAsFile(); if (f) files.push(f) }
  }
  return files.length ? files : null
}

/** The files of a drop, with the folders among them set apart (a folder is a File too, of size 0 and no type). */
export function droppedFiles(dt: DataTransfer | null): { files: File[]; folders: string[] } {
  if (!dt) return { files: [], folders: [] }
  const files: File[] = [], folders: string[] = []
  const items = [...dt.items].filter(i => i.kind === 'file')
  if (items.length) {
    for (const it of items) {
      const entry = (it as DataTransferItem & { webkitGetAsEntry?(): { isDirectory: boolean; name: string } | null }).webkitGetAsEntry?.()
      const f = it.getAsFile()
      if (entry?.isDirectory) folders.push(entry.name || f?.name || 'folder')
      else if (f) files.push(f)
    }
    return { files, folders }
  }
  return { files: [...dt.files], folders }
}
