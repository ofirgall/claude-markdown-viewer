// The desktop's drop target (prompt-attachments UI U7): a file dragged anywhere over the page shows a frame and a card
// while a composer can take it; a drop attaches and focuses the field. File drags are always default-prevented, so a
// missed drop (no composer, an ended session) never makes the browser leave the page for the file.
import { Show, createSignal, onCleanup, onMount } from 'solid-js'
import { focusComposer, reachable } from '../draft'
import { addFiles, canAttach } from './state'
import { droppedFiles, isFileDrag } from './intake'
import './composer.css'

export function DropTarget() {
  const [over, setOver] = createSignal(false)
  const active = () => reachable() && canAttach()
  onMount(() => {
    let depth = 0
    const enter = (e: DragEvent) => {
      if (!isFileDrag(e.dataTransfer)) return
      e.preventDefault()
      depth++
      if (active()) setOver(true)
    }
    const leave = (e: DragEvent) => {
      if (!isFileDrag(e.dataTransfer)) return
      depth = Math.max(0, depth - 1)
      if (!depth) setOver(false)
    }
    const overFn = (e: DragEvent) => {
      if (!isFileDrag(e.dataTransfer)) return
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = active() ? 'copy' : 'none'
    }
    const drop = (e: DragEvent) => {
      if (!isFileDrag(e.dataTransfer)) return
      e.preventDefault()
      depth = 0
      setOver(false)
      if (!active()) return
      const { files, folders } = droppedFiles(e.dataTransfer)
      if (files.length || folders.length) { addFiles(files, { folders }); focusComposer() }
    }
    window.addEventListener('dragenter', enter)
    window.addEventListener('dragleave', leave)
    window.addEventListener('dragover', overFn)
    window.addEventListener('drop', drop)
    onCleanup(() => {
      window.removeEventListener('dragenter', enter)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('dragover', overFn)
      window.removeEventListener('drop', drop)
    })
  })
  return (
    <Show when={over() && active()}>
      <div class="drop-target" data-testid="drop-target" aria-hidden="true">
        <div class="drop-frame" />
        <div class="drop-card">Drop to attach to the next prompt</div>
      </div>
    </Show>
  )
}
