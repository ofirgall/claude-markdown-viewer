import { Show, createEffect, onCleanup, onMount } from 'solid-js'
import type { Session } from './data/session'
import { useTransport } from './data/transport'
import { Header } from './Header'
import { ConversationList } from './ConversationList'
import { TurnsPanel } from './TurnsPanel'
import { SearchBar } from './search/SearchBar'
import { initSearch } from './search/state'
import { installKeys } from './keys'
import { Composer } from './Composer'
import { composerShown } from './composer-shown'
import { FilesPanel } from './FilesPanel'
import { FileView } from './FileView'
import { ReviewView } from './review/ReviewView'
import { reviewOpen } from './review/state'
import { ReviewPhone } from './review/phone/ReviewPhone'
import { AskLayer } from './asks/AskLayer'
import { StatusStrip } from './status/StatusStrip'
import { AttachmentViewer } from './attachments/Viewer'
import { ImagePreview } from './attachments/ImagePreview'
import { DropTarget } from './attachments/DropTarget'
import { resetMedia } from './attachments/media'
import { closeSearch } from './search/state'
import { useLayout } from './layout'
import { CursorMode } from './cursor/Cursor'
import { NotesLayer } from './notes/NotesLayer'
import { PhoneHeader } from './phone/PhoneHeader'
import { installSwipe } from './phone/swipe'
import { appRoot, filesPinned, openFile, setFilesPinned, setTurnsOpen, turnsOpen } from './ui'
import './agents/AgentCall' // registers the agent row with ToolCalls' slot
import './agents/ChangesAction' // fills the action bar's `Changes` slot
import { StopConfirm } from './agents/StopAgent' // (and fills its `Stop` slot)
import { AgentsAnnouncer } from './agents/Announcer'
import { AgentView } from './agents/AgentView'
import { AgentsPanel } from './agents/AgentsPanel'
import { AgentsChip } from './agents/AgentsChip'
import { agentOpen, agentsListOpen, setAgentsListOpen } from './agents/state'
import { setClockOffset } from './agents/clock'

export function App(p: { session: Session }) {
  const layout = useLayout()
  const phone = () => layout() === 'phone'
  createEffect(() => { appRoot().classList.toggle('turns-open', turnsOpen()) })
  createEffect(() => { appRoot().classList.toggle('files-pinned', filesPinned()) })
  createEffect(() => { appRoot().classList.toggle('file-open', !!openFile()); if (openFile()) closeSearch() })
  createEffect(() => { appRoot().classList.toggle('agent-open', agentOpen()) })
  createEffect(() => { appRoot().classList.toggle('agents-open', agentsListOpen() && p.session.agents.on()) })
  createEffect(() => setClockOffset(p.session.agents.clockOffset()))
  onCleanup(() => appRoot().classList.remove('turns-open', 'files-pinned', 'file-open', 'agent-open', 'agents-open'))
  onCleanup(resetMedia) // every attachment object URL goes with the conversation (U11, U17)
  initSearch(p.session, useTransport())
  // the desktop's keymap is not installed on the phone; its touch counterpart is the swipe handler
  onMount(() => onCleanup(phone() ? installSwipe() : installKeys(p.session)))
  // a phone's sheets sit over each other and the file: opening a file closes the files sheet, so Back returns to the conversation
  createEffect(() => { if (phone() && openFile()) { setFilesPinned(false); setTurnsOpen(false) } })
  // the agents sheet is one of them: it closes the turns drawer, and a file or the review over it closes it (subagent-view U7)
  createEffect(() => { if (phone() && agentsListOpen()) setTurnsOpen(false) })
  createEffect(() => { if (phone() && turnsOpen()) setAgentsListOpen(false) })
  createEffect(() => { if (phone() && (openFile() || reviewOpen())) setAgentsListOpen(false) })
  return (
    <>
      {/* first: its Esc listener goes in ahead of the others (terminal-prompt-images D10) */}
      <ImagePreview />
      <Show when={phone()} fallback={<Header session={p.session} />}><PhoneHeader session={p.session} /></Show>
      <TurnsPanel session={p.session} />
      <Show when={phone() && (turnsOpen() || filesPinned() || (agentsListOpen() && p.session.agents.on()))}>
        <div class="sheet-backdrop" data-testid="sheet-backdrop" onClick={() => { setTurnsOpen(false); setFilesPinned(false); setAgentsListOpen(false) }} />
      </Show>
      <SearchBar />
      <FilesPanel session={p.session} />
      <AgentsPanel session={p.session} />
      <FileView session={p.session} />
      <Show when={p.session.agents.on()}><AgentView session={p.session} /></Show>
      <Show when={phone()} fallback={<ReviewView session={p.session} />}><ReviewPhone session={p.session} /></Show>
      <ConversationList session={p.session} />
      {/* on the desktop both are parts of the composer (composer-island); without one they stand at the page's bottom */}
      <Show when={phone() || !composerShown()}>
        <AgentsChip session={p.session} />
        <StatusStrip session={p.session} />
      </Show>
      <Composer session={p.session} />
      <AskLayer session={p.session} />
      <Show when={p.session.agents.on()}>
        <StopConfirm session={p.session} />
        <AgentsAnnouncer session={p.session} />
      </Show>
      <AttachmentViewer />
      {/* vim-style cursor mode (cursor-copy-annotate): the desktop layout only */}
      <Show when={!phone()}><CursorMode session={p.session} /></Show>
      <Show when={!phone()}><NotesLayer session={p.session} /></Show>
      {/* file drags over the page attach to the composer (desktop only, U7) */}
      <Show when={!phone()}><DropTarget /></Show>
    </>
  )
}
