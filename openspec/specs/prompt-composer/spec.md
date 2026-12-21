# prompt-composer Specification

## Purpose
Writing the next prompt on the conversation page. A composer edits the agent's shared draft, syncs it at focus boundaries instead of on every keystroke, and sends it to the agent.

## Requirements

### Requirement: Composer on the conversation page
The conversation page SHALL show a composer at the bottom of a live session's page while agents-bridge can reach its agent: the viewer is connected to the bridge, and at least one of the agent's ops is available. It SHALL be collapsed to one line until focused, and grow with its text up to a third of the window. Ended sessions, sessions with no reachable agent, and every session when agents-bridge is not running SHALL show no composer.

#### Scenario: Live session
- **WHEN** the page of a running session whose agent is linked to the bridge is open
- **THEN** a one-line composer is shown at the bottom and does not cover the newest turn

#### Scenario: Ended session
- **WHEN** the page of a session whose agent has exited is open
- **THEN** no composer is shown

#### Scenario: Bridge not running
- **WHEN** agents-bridge is not installed or not running
- **THEN** no composer is shown, and the page otherwise works as before

### Requirement: Sync at focus boundaries
The composer SHALL fetch the draft when it gains focus, and when the page becomes visible or the window gains focus while it is focused. It SHALL write the draft when it loses focus, when the page is hidden, when the window loses focus, and when the composer is closed with Esc. It SHALL NOT write the draft on every keystroke.

#### Scenario: Edited in KoalaVim, then the page
- **WHEN** the draft was changed elsewhere and the reader then focuses the composer
- **THEN** the composer shows the changed text before the reader types

#### Scenario: Leaving the pane
- **WHEN** the reader types in the composer and focus moves to another herdr pane
- **THEN** the typed text is written to the draft

#### Scenario: No write per keystroke
- **WHEN** the reader types ten characters without leaving the composer
- **THEN** no draft write is made until the composer loses focus or sends

### Requirement: Conflicts are shown, not overwritten
When a write is rejected because the draft changed elsewhere, the composer SHALL keep the reader's text and show both versions. It SHALL offer to keep the reader's version, which is a forced write, or take the other version. The reader's text SHALL NOT be discarded silently.

#### Scenario: Both sides edited
- **WHEN** the draft was changed in KoalaVim after the composer last fetched it, and the composer then loses focus with different text
- **THEN** the composer shows a conflict with both texts, and the draft keeps KoalaVim's text until the reader chooses

### Requirement: Draft changes while unfocused
While the composer is not focused, it SHALL show the latest draft from `draft.changed` events. While it is focused, it SHALL mark that the draft changed elsewhere, without replacing the reader's text.

#### Scenario: Change arrives while typing
- **WHEN** the draft changes elsewhere while the reader is typing in the composer
- **THEN** the composer keeps the reader's text and shows a "changed elsewhere" marker

### Requirement: Sending
Cmd+Enter or Ctrl+Enter in the composer SHALL submit its text as the agent's next prompt. Alt+Enter SHALL steer the running turn, and only when the agent supports steering. The composer SHALL also show a Send button, and a Steer button when the agent supports steering, which act as these keys do. On success the composer SHALL clear and the page SHALL keep following the conversation. On failure the text SHALL stay in the composer with the reason shown.

#### Scenario: Send
- **WHEN** the reader presses Cmd+Enter with text in the composer
- **THEN** the text is sent, the composer clears, and the new prompt appears in the conversation when the agent records it

#### Scenario: Send button
- **WHEN** the reader clicks or taps Send with text in the composer
- **THEN** the text is sent exactly as with Cmd+Enter

#### Scenario: Steer not supported
- **WHEN** the agent does not support steering
- **THEN** Alt+Enter does nothing, and the composer shows no Steer button and no steer hint

#### Scenario: Agent in a dialog
- **WHEN** a submit fails because the agent has a dialog open
- **THEN** the text stays in the composer and the reason is shown

### Requirement: Queued sends are visible
A prompt sent from the composer that Claude has not taken yet, because it is mid-turn, SHALL show in the composer as a queued send until it enters, and a send that never enters SHALL show as an error with its reason.

#### Scenario: Sent while Claude works
- **WHEN** the reader sends a prompt while Claude is in the middle of a turn
- **THEN** the composer clears, shows one ellipsized line "Queued — Claude is busy" with the start of the prompt, and removes the line when the prompt enters Claude

#### Scenario: Entered at once
- **WHEN** Claude is idle and takes the prompt within a moment
- **THEN** no queued line shows

#### Scenario: Many waiting
- **WHEN** more than two sends are queued
- **THEN** two lines show, the rest as a count

#### Scenario: Another send while one waits
- **WHEN** a send is queued and the reader writes another prompt
- **THEN** the Send button says it will wait for Claude, Steer is still offered, and the queued send stays visible

#### Scenario: Dropped
- **WHEN** a queued send is refused or its session ends before it enters
- **THEN** the line becomes an error naming the reason, and the prompt's text returns to the draft if the draft is empty, else the draft is left as it is

#### Scenario: Steer is not queued
- **WHEN** the reader steers the running turn
- **THEN** no queued line shows, because the text enters the running turn

### Requirement: Page keys yield to the composer
While the composer has focus, the page's navigation and toggle keys SHALL NOT act. Esc SHALL write the draft, leave the composer and return the keys to the page. A page key SHALL focus the composer.

#### Scenario: Typing letters
- **WHEN** the reader types "jkhl" in the composer
- **THEN** the letters go into the text, and the page neither scrolls nor moves between turns

#### Scenario: Focus key
- **WHEN** the reader presses `i` on the page
- **THEN** the composer opens and takes focus with the latest draft

### Requirement: Writes are protected
Draft writes and submits from the page SHALL require the page's session cookie. They SHALL also require a request header that a cross-site form cannot send, and an Origin that matches the daemon. Any other request SHALL be rejected without changing the draft or sending anything.

#### Scenario: Cross-site request
- **WHEN** another site's page posts to the submit endpoint from the reader's browser
- **THEN** the daemon rejects it and nothing is sent to the agent

### Requirement: Composer through a proxy
When the conversation is mounted with a host-supplied transport, the composer SHALL read, write and send the draft through that transport, with the same sync, conflict and send behaviour as on the desktop page.

#### Scenario: Conflict on the phone
- **WHEN** the draft was changed in KoalaVim after the phone's composer fetched it, and the phone's composer is then left with different text
- **THEN** the phone shows the conflict with both texts, offering to keep its version or take KoalaVim's

### Requirement: Stop button
While Claude works on a turn in a live session whose controls are available, the composer SHALL show a Stop button next to Send. Send and Steer SHALL stay, because a prompt sent meanwhile is still queued or steered. Pressing Stop SHALL send one Stop request and show the button as "Stopping…" and disabled until the turn ends or the request fails. The button SHALL go away when Claude is no longer working. Queued sends SHALL stay listed.

#### Scenario: Stop while Claude works
- **WHEN** Claude is mid-turn and the reader presses Stop
- **THEN** the button reads "Stopping…", and it disappears together with the "Working…" indicator when the turn ends

#### Scenario: Idle
- **WHEN** Claude is idle
- **THEN** no Stop button shows, and Send is where it always is

#### Scenario: A queued send remains
- **WHEN** the reader stops a turn while one send is queued
- **THEN** the queued line stays visible until that prompt enters Claude

#### Scenario: Stop fails
- **WHEN** the Stop request is answered with an error or times out
- **THEN** the button is enabled again and the reason shows in the composer

### Requirement: Stop shortcut
On the desktop page, Cmd+. or Ctrl+. SHALL stop the running turn, from the composer and from the page alike, and do nothing when no Stop button shows. Esc SHALL NOT stop Claude: in the composer it keeps writing the draft and leaving, and on the page it keeps closing what is open.

#### Scenario: From the composer
- **WHEN** the reader presses Cmd+. while typing in the composer and Claude is mid-turn
- **THEN** the turn is stopped, the text stays in the composer, and the composer keeps the focus

#### Scenario: Esc is unchanged
- **WHEN** the reader presses Esc in the composer while Claude is mid-turn
- **THEN** the draft is written and the composer loses focus, and Claude's turn goes on

### Requirement: Controls row
For a live session whose controls are available, the composer SHALL show a controls row with a mode chip and a model chip. The mode chip SHALL name the session's permission mode. The model chip SHALL name the model setting and the effort level, and mark thinking when it is on. Both SHALL follow the `controls` event, so a change made in the terminal shows without a reload.

#### Scenario: Current values
- **WHEN** the page of a session in plan mode on `opus` at effort `high` opens
- **THEN** the mode chip reads "Plan" and the model chip reads "opus · high"

#### Scenario: Changed in the terminal
- **WHEN** the person presses Shift+Tab in the terminal and the mode becomes `acceptEdits`
- **THEN** the mode chip reads "Accept edits" within a second, with no reload

### Requirement: Controls are hidden when unavailable
When the session's controls are unavailable (an ended session, an older mod, an older daemon, or a host that does not relay them), the composer SHALL show no Stop button, no controls row and no autocomplete, and SHALL otherwise work as before. When the controls become unavailable while a picker is open, the picker SHALL close.

#### Scenario: Older daemon
- **WHEN** the page talks to a daemon whose index carries no controls
- **THEN** the composer looks and works as it did before this capability, with Send and Steer only

#### Scenario: Mod disconnects
- **WHEN** the session's mod ends while the mode picker is open
- **THEN** the picker closes and the controls row disappears

### Requirement: Controls without the prompt field
When a live session's controls are available but agents-bridge cannot reach its agent, the page SHALL still show the bottom bar with the controls row and, while Claude works, the Stop button. The bar SHALL then have no prompt field, Send or Steer.

#### Scenario: Bridge down, Claude working
- **WHEN** agents-bridge is not running and Claude is mid-turn in a session whose controls are available
- **THEN** the bottom bar shows the chips and Stop, without a text field, and Stop ends the turn

### Requirement: Mode picker
The mode chip SHALL open a picker that lists the session's modes, tightest first, each with its name, an icon and a one-line description, and marks the current one. Each mode SHALL have its own colour, with `bypassPermissions` in the error colour, and the name and icon SHALL carry the meaning without the colour. Modes the session has not been seen to offer SHALL be listed apart and marked as possibly unavailable.

#### Scenario: Picking plan
- **WHEN** the session is idle in default mode and the reader picks "Plan"
- **THEN** a mode request for `plan` is sent and the picker closes

#### Scenario: Bypass stands out
- **WHEN** the picker lists `bypassPermissions`
- **THEN** its row uses the error colour and a warning icon, and says that Claude runs every tool without asking

#### Scenario: Bypass never seen
- **WHEN** the session's offered modes do not include `bypassPermissions`
- **THEN** it is listed under a separate heading that says this session may not allow it

### Requirement: A mode switch shows as pending until Claude Code confirms it
After a mode is picked, the chip SHALL keep showing the mode Claude Code last reported, with a busy mark and the target's name, and SHALL NOT show the target as current before the request succeeds. Modes passed on the way SHALL NOT flash in the chip. While a switch is pending, the mode picker SHALL NOT accept another pick. On success the chip SHALL show the reported mode. On failure it SHALL show the mode Claude Code reports and the reason.

#### Scenario: Two presses away
- **WHEN** the reader picks "Plan" in default mode and the switch takes two key presses
- **THEN** the chip reads "Default → Plan" with a busy mark until the request answers, then "Plan"; it never reads "Accept edits"

#### Scenario: Refused
- **WHEN** a pending switch is answered as unavailable
- **THEN** the chip shows the mode the answer reports, and a note says the session does not offer that mode

### Requirement: Looser modes are confirmed
Picking `bypassPermissions` or `auto` SHALL open a confirmation before any request is sent. It SHALL name the mode, say what Claude will do without asking, and offer Cancel and a confirm action, with Cancel focused first. The request SHALL be sent, marked as confirmed, only after the confirm action. Tighter modes SHALL need no confirmation.

#### Scenario: Cancelled
- **WHEN** the reader picks "Bypass permissions" and then cancels
- **THEN** no request is sent and the mode chip is unchanged

#### Scenario: Confirmed
- **WHEN** the reader picks "Bypass permissions" and confirms
- **THEN** one confirmed mode request is sent, and the chip shows the switch as pending

#### Scenario: Esc cancels
- **WHEN** the confirmation is open and the reader presses Esc
- **THEN** it closes as Cancel does, and focus returns to the mode chip

### Requirement: Disabled controls say why
A control or option that cannot be used now SHALL be shown disabled with its reason as visible text in the picker and in its accessible description. The reasons SHALL cover: Claude is working and the switch would pass a looser mode; Claude is waiting for an answer; the setting is locked; key presses are not supported for the agent; another change is pending.

#### Scenario: Leaving plan while Claude works
- **WHEN** Claude is busy in plan mode and the reader opens the mode picker
- **THEN** "Default" is disabled with the text "Not while Claude works. Stop first, or wait."

#### Scenario: A dialog is open
- **WHEN** Claude is waiting on a permission ask
- **THEN** every mode is disabled with a reason that tells the reader to answer Claude first

#### Scenario: Plan only
- **WHEN** the session's mode can only be switched to plan
- **THEN** "Plan" is enabled and the other modes are disabled with the reason that this agent's terminal cannot be sent the keys

### Requirement: Model settings
The model chip SHALL open one settings picker with three parts: the models the session offers, the effort levels, and a thinking switch, each showing its current value. Picking a value SHALL send its request and show that row as pending until the answer. The picker SHALL say that model and effort choices are saved as the person's default for new sessions. A locked or missing setting SHALL be disabled, or left out when missing, with its reason.

#### Scenario: Switch the model mid-turn
- **WHEN** Claude is mid-turn and the reader picks `sonnet`
- **THEN** the request is sent, and the chip reads "sonnet" once it succeeds

#### Scenario: Saved as default
- **WHEN** the reader opens the settings picker
- **THEN** it shows the line "Model and effort are saved as your default for new sessions."

#### Scenario: Thinking locked
- **WHEN** the session reports thinking as locked
- **THEN** the thinking switch is disabled and says it is locked by settings

### Requirement: A queued effort change is shown
When an effort change waits for Claude to be idle, the model chip and the effort part of the picker SHALL show the level in force and the queued level together, marked as waiting. The mark SHALL clear when the controls report the level applied or no longer queued.

#### Scenario: Effort while Claude works
- **WHEN** Claude is mid-turn at effort `high` and the reader picks `low`
- **THEN** the chip reads "high → low" with a waiting mark, and reads "low" after the turn ends

### Requirement: Control failures are shown
A Stop or control request that fails SHALL leave the control showing the value Claude Code reports and SHALL show a note in the composer with the reason in plain words. The note SHALL be announced to assistive technology and SHALL go away at the next successful change or when dismissed.

#### Scenario: Timeout
- **WHEN** a model request gets no answer in time
- **THEN** the chip shows the model as before and a note says Claude Code did not answer

### Requirement: Slash-command autocomplete
When the composer's text starts with `/` and the caret is in that first word, the composer SHALL show the session's commands that match what is typed. Each row SHALL show the name, its one-line description and its source (built-in, user, MCP, or the plugin's name). Matches at the start of the name, or of a part after `:`, SHALL rank before other matches. Choosing a row SHALL replace the word with `/name` and a space, and leave the caret after it.

#### Scenario: Typing a slash
- **WHEN** the reader types `/` in an empty composer
- **THEN** the list opens with the session's commands in the terminal's order

#### Scenario: Plugin command by its short name
- **WHEN** the reader types `/prop` in a session with the `opsx` plugin
- **THEN** `opsx:propose` is listed with the plugin's name as its source

#### Scenario: Chosen
- **WHEN** the reader chooses `compact`
- **THEN** the text becomes `/compact ` with the caret at the end, and the list closes

#### Scenario: Slash later in the text
- **WHEN** the reader types `see src/web` in the composer
- **THEN** no command list opens

### Requirement: Command prompts are recognised
When the text is a known command, with or without arguments, the composer SHALL show the command's description as a hint and label Send as running the command. When the text starts with `/` and names no known command, the composer SHALL say so before sending. The text SHALL still be sendable, and a refusal SHALL keep the text with its reason.

#### Scenario: Arguments
- **WHEN** the text is `/compact keep the plan`
- **THEN** the hint shows the description of `compact`, and the Send button reads "Run"

#### Scenario: Unknown command
- **WHEN** the text is `/nosuch thing`
- **THEN** a note says `/nosuch` is not a command of this session

### Requirement: File mention autocomplete
When the caret is in a word that starts with `@`, at the start of the text or after whitespace, the composer SHALL show workspace paths that match the characters after the `@`. A row SHALL show the file's name with the matched characters marked, its directory, and whether the session edited it. Choosing a file SHALL replace the word with the mention and a space. Choosing a directory SHALL insert it with its trailing `/` and keep the list open on its contents.

#### Scenario: Fuzzy match
- **WHEN** the reader types `look at @comp`
- **THEN** `Composer.tsx` is listed with `src/web/conversation/` as its directory and "Comp" marked

#### Scenario: Chosen
- **WHEN** the reader chooses `src/web/conversation/Composer.tsx`
- **THEN** the text becomes `look at @src/web/conversation/Composer.tsx ` and the list closes

#### Scenario: Path with a space
- **WHEN** the reader chooses `docs/My Notes.md`
- **THEN** the text gets `@"docs/My Notes.md"`

#### Scenario: Just an at sign
- **WHEN** the reader types `@` after a space
- **THEN** the files the session edited are listed first

#### Scenario: An address is not a mention
- **WHEN** the reader types `mail me@example`
- **THEN** no list opens

### Requirement: File results stay in step with typing
File results SHALL be asked for after a short pause in typing, and an answer for an earlier query SHALL NOT replace the rows of a later one. The rows shown SHALL stay until newer ones arrive, so the list does not flicker. When nothing matches, the list SHALL say so. When the workspace index was cut short, the list SHALL say that not every file is covered. When completion is unavailable, no list SHALL open and typing SHALL be unaffected.

#### Scenario: Slow answer
- **WHEN** the answer for `@co` arrives after the answer for `@comp`
- **THEN** the list keeps the rows for `comp`

#### Scenario: No match
- **WHEN** the reader types `@zzzz` and no path matches
- **THEN** the list shows "No files match"

### Requirement: Autocomplete keys
While an autocomplete list is open, ArrowUp and ArrowDown SHALL move the highlighted row, Enter and Tab SHALL choose it, and Esc SHALL close the list only: the composer keeps focus and the draft is not written. Cmd+Enter and Ctrl+Enter SHALL send the text as typed. With no list open, these keys SHALL act as before. A click outside the list, or moving the caret out of the word, SHALL close it.

#### Scenario: Enter chooses
- **WHEN** the command list is open with `compact` highlighted and the reader presses Enter
- **THEN** `/compact ` is inserted and nothing is sent

#### Scenario: Esc closes the list first
- **WHEN** the reader presses Esc with the list open, then Esc again
- **THEN** the first press closes the list and the composer keeps focus, and the second writes the draft and leaves the composer

#### Scenario: The list stays closed
- **WHEN** the reader closed the list with Esc and keeps typing in the same word
- **THEN** the list stays closed until a new `/` or `@` word is started

### Requirement: Autocomplete is accessible
The composer's field SHALL be exposed as a combobox that controls a listbox of options. The highlighted option SHALL be the field's active descendant, so focus stays in the field. The count of results SHALL be announced politely when it changes. Every option SHALL have an accessible name with its name, description or directory, and source.

#### Scenario: Screen reader
- **WHEN** the command list opens and the reader presses ArrowDown
- **THEN** the field reports itself expanded, and the second option is announced with its name and description

### Requirement: Keys for the controls
On the desktop page, outside text fields, `m` SHALL open the mode picker and `M` the model settings, when the controls are available. Pickers SHALL be operable by keyboard: arrows move, Enter or Space chooses, Esc closes and returns focus to the chip. The chips SHALL follow the prompt field in the tab order. While a picker or the confirmation is open, the page's navigation keys SHALL NOT act.

#### Scenario: Mode by keyboard
- **WHEN** the reader presses `m`, ArrowDown and Enter
- **THEN** the picker opens, the next mode is highlighted, and it is requested

#### Scenario: Typing m in the composer
- **WHEN** the reader types "m" in the composer
- **THEN** the letter goes into the text and no picker opens

### Requirement: Controls in both themes and with reduced motion
The controls, pickers and lists SHALL be legible in the light and the dark theme, with text contrast of at least 4.5 to 1 for every mode colour. When the reader prefers reduced motion, pickers and lists SHALL open and close without movement, and busy marks SHALL be still.

#### Scenario: Reduced motion
- **WHEN** the reader prefers reduced motion and a mode switch is pending
- **THEN** the busy mark does not animate, and the pending text still shows

### Requirement: Controls through a proxy
When the conversation is mounted with a host-supplied transport, Stop, the controls and both autocompletes SHALL work through that transport as on the desktop page. Pickers, lists and the confirmation SHALL render inside the mounted element and take its styles only. A host whose transport refuses the routes SHALL get a conversation without them.

#### Scenario: Host without the routes
- **WHEN** the host's proxy answers 404 for the command catalogue
- **THEN** typing `/` opens no list, and the rest of the composer works

### Requirement: Attaching files
The composer SHALL offer an attach control that opens the system's file chooser, and SHALL add every chosen file to the next prompt as an attachment. Several files SHALL be addable at once. The control SHALL show only where uploads can be carried: when they cannot, the composer SHALL work as a text composer with no attach control.

#### Scenario: Choose two files
- **WHEN** the reader activates the attach control and chooses a PNG and a PDF
- **THEN** two attachment chips show above the text field, and nothing is sent to Claude

#### Scenario: Uploads not available
- **WHEN** the page is connected in a way that cannot carry uploads
- **THEN** no attach control shows, pasting and dropping files add nothing, and text sends work as before

### Requirement: Paste and drop on the desktop
On the desktop page, pasting a copied image or copied files into the composer SHALL attach them, and dragging files over the page SHALL show a drop target that attaches them on drop. A paste that carries formatted text SHALL paste as text. A drop SHALL never make the browser leave the page.

#### Scenario: Paste a screenshot
- **WHEN** the reader copies a screenshot and presses the paste key in the composer
- **THEN** the screenshot shows as an attachment chip, and the text is unchanged

#### Scenario: Paste from a spreadsheet
- **WHEN** the clipboard holds copied cells as text and as a picture
- **THEN** the text is pasted and nothing is attached

#### Scenario: Drop on the page
- **WHEN** the reader drags a log file from the desktop over the conversation and drops it
- **THEN** a drop target shows during the drag, the file becomes an attachment chip, and the page stays open

#### Scenario: Drop with no composer
- **WHEN** a file is dropped on the page of an ended session
- **THEN** nothing is attached and the browser does not open the file in place of the page

### Requirement: Attachment chips
Each attachment SHALL show as a chip above the text field: an image as a thumbnail, any other file by its name, kind and size. A chip SHALL have a remove control, and removing SHALL cancel an upload in progress. Activating a ready chip SHALL open the attachment as it opens from a sent prompt. The chips SHALL stay on one row that scrolls sideways.

#### Scenario: Remove while uploading
- **WHEN** the reader removes a chip whose upload is half done
- **THEN** the chip goes, the upload stops, and the next send does not carry that file

#### Scenario: Many attachments
- **WHEN** eight images are attached
- **THEN** the chips stay on one row that scrolls sideways, and the text field keeps its place

### Requirement: Upload state on the chip
A chip SHALL show its state: being prepared, uploading with the share already sent, ready, or failed with the reason. A failure that a new try can fix SHALL offer Retry on the chip; any other failure SHALL offer only removal. State changes SHALL be announced to assistive technology.

#### Scenario: Progress
- **WHEN** a 4 MB photo uploads over a slow link
- **THEN** its chip shows how much has been sent, then shows as ready

#### Scenario: Connection lost
- **WHEN** an upload fails because the viewer cannot be reached
- **THEN** the chip shows it failed with a Retry control, and Retry uploads the same file again without choosing it again

#### Scenario: Refused kind
- **WHEN** the daemon refuses a file as an unsupported kind
- **THEN** the chip shows the reason and offers removal, not Retry

### Requirement: Images are prepared before upload
Before an image leaves the device, the page SHALL turn it upright, remove its embedded metadata, including location, and scale it so its long edge is at most 2048 pixels. Animated GIFs SHALL be uploaded unchanged. An image the browser cannot decode SHALL be uploaded as it is, for the daemon to accept or refuse.

#### Scenario: Phone photo
- **WHEN** a 12-megapixel portrait photo taken with location on is attached
- **THEN** the uploaded image is upright, at most 2048 pixels on its long edge, and holds no location data

#### Scenario: HEIC the browser cannot decode
- **WHEN** a HEIC photo is attached in a browser that cannot decode HEIC
- **THEN** the original file is uploaded, and the chip shows the daemon's answer: ready, or the reason it was refused

### Requirement: Limits are shown before uploading
The composer SHALL hold at most 10 attachments. Files past that limit, files over 20 MiB after preparation, folders, and kinds that are plainly unreadable (video, audio, archives) SHALL be refused on the page with a message naming the file and the reason, without uploading them.

#### Scenario: Eleventh file
- **WHEN** the reader chooses 4 files while 8 are attached
- **THEN** 2 are added, and a message says 2 were not added because a prompt takes at most 10

#### Scenario: Video
- **WHEN** the reader chooses a video
- **THEN** it is not uploaded, and a message says videos cannot be attached

### Requirement: Sending with attachments
A send or steer SHALL carry the composer's ready attachments with its text, and SHALL be allowed with attachments and no text. On success the chips SHALL clear with the text. On failure the text and the chips SHALL stay, with the reason shown. A send SHALL NOT go out while an attachment has failed and is still in the composer.

#### Scenario: Photo with a question
- **WHEN** the reader attaches a photo, types a question and presses the send key
- **THEN** one send carries the text and the photo, and the composer's text and chips clear

#### Scenario: Attachment only
- **WHEN** one PDF is attached and the text field is empty
- **THEN** Send is enabled and sends the PDF alone

#### Scenario: Failed attachment
- **WHEN** one of two attachments has failed
- **THEN** Send is disabled and says why, until the failed one is retried successfully or removed

#### Scenario: Send refused
- **WHEN** a send with attachments fails because the agent has a dialog open
- **THEN** the text and the chips stay in the composer and the reason is shown

### Requirement: Send waits for uploads
When the reader sends while attachments are still being prepared or uploaded, the composer SHALL show that the send is waiting, and SHALL send once every attachment is ready. The reader SHALL be able to cancel the waiting send. If an attachment fails meanwhile, the send SHALL be called off, with the text and the chips kept.

#### Scenario: Send pressed early
- **WHEN** the reader presses the send key while a photo is at 40%
- **THEN** the composer shows the send is waiting for the upload, and the prompt is sent with the photo when the upload finishes

#### Scenario: Upload fails while waiting
- **WHEN** the upload fails while a send is waiting
- **THEN** nothing is sent, and the chip shows the failure with the text still in the field

### Requirement: Queued and dropped sends show attachments
A queued send that carries attachments SHALL show their count on its line. When a queued send with attachments is dropped or fails, its attachments SHALL return to the composer as ready chips, without a new upload, if the composer holds no attachments; otherwise the composer's attachments SHALL be left as they are.

#### Scenario: Queued with photos
- **WHEN** a send with text and two photos waits for Claude
- **THEN** the queued line shows the start of the text and that it carries 2 attachments

#### Scenario: Dropped send
- **WHEN** a queued send with one photo is dropped and the composer is empty
- **THEN** the error line names the reason, the text returns to the field and the photo returns as a ready chip

### Requirement: Attachments are the composer's own
Attachments SHALL belong to the composer on this device and SHALL NOT be part of the shared draft: draft syncs, conflicts and their resolution SHALL leave the chips as they are. Ready attachments that were not sent SHALL still be in the composer after the page is reloaded in the same tab or app.

#### Scenario: Take theirs
- **WHEN** a draft conflict shows while two files are attached and the reader takes the other version
- **THEN** the text becomes the other version and both chips stay

#### Scenario: App reloaded after the camera
- **WHEN** the phone reloads the app after the reader returns from the camera with one uploaded photo attached
- **THEN** the photo's chip is in the composer again

### Requirement: Attachments are keyboard-operable
Every attachment action SHALL be reachable by keyboard: the attach control, each chip, its remove and retry controls. Each control SHALL have an accessible name that includes the file's name, and a visible focus mark. Removing a chip by keyboard SHALL move focus to a neighbouring chip, or to the text field when none is left.

#### Scenario: Remove by keyboard
- **WHEN** the reader moves focus to the second of three chips and presses Delete
- **THEN** that attachment is removed and focus is on a neighbouring chip

#### Scenario: Screen reader
- **WHEN** a screen reader user moves to a chip that is uploading
- **THEN** it reads the file's name, kind, size and upload state
