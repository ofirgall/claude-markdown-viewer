# conversation-view Specification

## Purpose

The conversation page: shows a whole Claude Code session as one continuous, scrollable agent conversation that stays fast however long the session grows, and updates live as Claude works.

## Requirements

### Requirement: One continuous scroll
The page SHALL show every turn of the session in order in one vertical scroll. Each turn is its prompt followed by Claude's messages and tool calls.

#### Scenario: Scrolling across turns
- **WHEN** the reader scrolls up past the start of a turn
- **THEN** the end of the previous turn comes into view with no page change or reload

### Requirement: Only nearby turns are rendered
The page SHALL keep in the document only turns within about two screens of the viewport. Other turns SHALL be stand-ins that keep the scroll height. Their bodies SHALL be fetched when they come near the viewport.

#### Scenario: Long session
- **WHEN** a session with 500 turns is open
- **THEN** the number of rendered turns stays bounded by what fits within two screens of the viewport

#### Scenario: Scrolling to an old turn
- **WHEN** the reader scrolls toward turns not yet loaded
- **THEN** they are fetched and rendered before they enter the viewport in normal scrolling

### Requirement: Stable scroll position
Rendering, measuring or dropping turns SHALL NOT move the content the reader is looking at.

#### Scenario: Older turn renders taller than its stand-in
- **WHEN** a turn above the viewport renders with a different height than its stand-in
- **THEN** the content in the viewport stays where it was

### Requirement: Open at the end, following
The page SHALL open scrolled to the end of the newest turn, in follow mode. In follow mode, new content keeps the end in view.

#### Scenario: Opening a live session
- **WHEN** the page opens
- **THEN** the end of the newest turn is in view and new output keeps it in view

#### Scenario: Turn in the address
- **WHEN** the page opens with a turn named in its address
- **THEN** it opens with that turn's prompt at the top, follow mode off

### Requirement: Leaving and resuming follow
Scrolling up or navigating away from the end SHALL turn follow mode off. Reaching the end of the newest turn SHALL turn it back on.

#### Scenario: Scroll up while Claude works
- **WHEN** the reader scrolls up during a live turn
- **THEN** new output does not move the viewport

#### Scenario: Back at the end
- **WHEN** the reader scrolls to the end of the newest turn
- **THEN** follow mode is on again

### Requirement: New-output pill
While follow mode is off and new content arrives, the page SHALL show a pill with the count of new messages and tool calls since follow stopped. Clicking it SHALL scroll to the end and turn follow on.

#### Scenario: Output arrives while scrolled up
- **WHEN** follow is off and two new messages arrive
- **THEN** a pill reading "↓ 2 new" appears

#### Scenario: Using the pill
- **WHEN** the reader clicks the pill
- **THEN** the page scrolls to the end, follow is on and the pill disappears

### Requirement: Sticky prompts
Each turn's prompt SHALL stick under the header while any part of its turn is in the viewport. The next turn's prompt SHALL push it out as it arrives.

#### Scenario: Reading a long reply
- **WHEN** the reader scrolls through a long reply
- **THEN** that turn's prompt stays visible under the header

#### Scenario: Next turn arrives
- **WHEN** the next turn's prompt reaches the stuck prompt
- **THEN** it pushes the stuck prompt off and becomes the stuck one

### Requirement: Stuck prompts shrink
A prompt SHALL shrink to at most two lines while stuck and show in full at its place in the flow. Clicking a stuck prompt SHALL scroll to the start of its turn.

#### Scenario: Long prompt stuck
- **WHEN** an eight-line prompt is stuck
- **THEN** it shows at most two lines, cut off with an ellipsis

#### Scenario: Click the stuck prompt
- **WHEN** the reader clicks a stuck prompt
- **THEN** the page scrolls to the start of that turn with the prompt shown in full

### Requirement: Current turn
The turn whose prompt is stuck SHALL be the current turn. The address, the turn counter, the turns list and the edited-files panel SHALL follow it.

#### Scenario: Scrolling into another turn
- **WHEN** the reader scrolls so turn 12's prompt becomes stuck
- **THEN** the address names turn 12 and the files panel lists turn 12's files

### Requirement: Live updates without full re-render
When the live turn grows, the page SHALL update only the changed part. Unchanged messages, open tool calls, diagrams, selections and scroll position SHALL be preserved.

#### Scenario: New message while a diagram is panned
- **WHEN** a new message is added to the live turn that also holds a zoomed diagram
- **THEN** the diagram keeps its zoom and is not redrawn

#### Scenario: Tool call finishes
- **WHEN** a running tool call finishes
- **THEN** its status changes in place and its open or closed state is kept

### Requirement: Responsive while rendering
Parsing Markdown and highlighting code SHALL NOT block scrolling or input.

#### Scenario: Rendering a large turn
- **WHEN** a turn with large code blocks is rendered while the reader scrolls
- **THEN** scrolling continues without frames longer than 50 ms caused by that rendering

### Requirement: Tool calls
Consecutive tool calls SHALL fold into a group showing the count, the tool names, failures and the running call. A call that started or resumed an agent SHALL stand outside the groups, as a row of its own between them. Each call SHALL open to its input and output, fetched when opened; an edit call that changed a file SHALL open to the diff of its change instead, with its input and output one step further inside it.

#### Scenario: Expand all
- **WHEN** the reader uses the expand-all key or button
- **THEN** every call expands or collapses, and agents' steps stay closed

#### Scenario: Opening a call
- **WHEN** the reader opens a collapsed tool call
- **THEN** its input and output load and show inside it

#### Scenario: Running call
- **WHEN** a call in a group is still running
- **THEN** the group shows it as running

#### Scenario: Opening an edit call
- **WHEN** the reader opens a collapsed Edit call that changed a file
- **THEN** the edit's diff loads and shows inside it, and its input and output load when the reader asks for them

#### Scenario: Agent call between other calls
- **WHEN** Claude ran Read, then an Agent call that started a subagent, then Bash, with no text between them
- **THEN** the turn shows a group holding the Read, then the agent's row, then a group holding the Bash

#### Scenario: Expand all with agents
- **WHEN** the reader expands all tool calls in a turn with an Agent call
- **THEN** the groups and their calls open, the agent's row stays closed, and no run of the agent is requested

### Requirement: Long prompts collapse in the flow
A prompt longer than four lines SHALL collapse after four lines behind a "Read more" toggle, and the toggle state SHALL persist while the page is open.

#### Scenario: Read more
- **WHEN** the reader clicks "Read more" on a collapsed prompt
- **THEN** the whole prompt shows and stays open across live updates

### Requirement: Diagrams
Mermaid diagrams SHALL render only when near the viewport, and SHALL NOT be rendered again for the same source and theme. Each diagram SHALL support title from the closest heading, pan, zoom, full screen with stepping through the turn's diagrams, contrast fixing for colors meant for the other theme, and an error view showing the error and source with the bad line marked and a copy button.

#### Scenario: Diagram scrolled far away
- **WHEN** a diagram is more than two screens from the viewport
- **THEN** it has not been rendered yet

#### Scenario: Same diagram again
- **WHEN** a turn holding a rendered diagram is dropped and later rendered again
- **THEN** the diagram appears without being rendered again

### Requirement: Code blocks
Code blocks SHALL be syntax highlighted, show their language and have a copy button.

#### Scenario: Copy code
- **WHEN** the reader clicks a code block's copy button
- **THEN** its text is on the clipboard and the button confirms it

### Requirement: Search
Search SHALL find text in the current turn or in all turns, filtered by prompts, responses, tools, code and diagrams, with a match count and stepping that opens the turn holding the next match. Search across all turns SHALL work without rendering every turn.

#### Scenario: Match in an unrendered turn
- **WHEN** searching all turns finds a match in a turn that is not rendered
- **THEN** stepping to it scrolls there, renders the turn and marks the match

### Requirement: Edited files
The page SHALL list the files Claude edited in the current turn in a side panel that opens on hover or is pinned. Markdown files SHALL open rendered in the page, live as they change, with a way back to the conversation at the same position.

#### Scenario: Open and return
- **WHEN** the reader opens an edited Markdown file and then goes back
- **THEN** the conversation shows at the position it had before

### Requirement: Header and appearance
The header SHALL show the title, workspace, branch (linked to the repository), pull request and session id (copy on click). The header SHALL be collapsed to a thin strip by default and open over the page on hover without moving the content; the reader SHALL be able to pin it open. The page SHALL support the configured theme and custom stylesheet, a light/dark toggle and an adjustable content width, all remembered, including whether the header is pinned.

#### Scenario: Theme toggle
- **WHEN** the reader toggles light/dark
- **THEN** the page and its diagrams switch theme and the choice is remembered

#### Scenario: Collapsed header
- **WHEN** the reader moves the pointer onto the strip at the top
- **THEN** the header opens over the page, the content does not move, and it closes when the pointer leaves

### Requirement: Fast first view
The page SHALL show the end of the newest turn without waiting for older turns or the diagram renderer to load.

#### Scenario: Opening a session with diagrams in old turns
- **WHEN** the page opens and only old turns hold diagrams
- **THEN** the diagram renderer is not loaded until one comes near the viewport

### Requirement: Pending asks on the desktop page
While an ask is open for the session, the conversation page SHALL show an "asking" banner above the composer, or at the bottom of the page when there is no composer. Clicking the banner or pressing `a` SHALL open the ask's form over the page. Closing the form without answering SHALL leave the ask open.

#### Scenario: Question while following
- **WHEN** Claude asks a question while the page follows the newest turn
- **THEN** the banner shows within 1 second and does not cover the newest turn's end

#### Scenario: Open with the key
- **WHEN** the reader presses `a` while an ask is open and no text field has focus
- **THEN** the ask's form opens with its first choice focused

#### Scenario: Dismiss without answering
- **WHEN** the reader closes the form with Esc
- **THEN** the form closes, the banner stays, and the terminal's dialog is unchanged

### Requirement: Ask forms are keyboard-operable
On the desktop page, an ask form SHALL be fully operable by keyboard. The arrow keys SHALL move between choices, Space SHALL toggle a multi-select choice, Enter SHALL submit, and digit keys SHALL pick a numbered choice, as in the terminal's dialog. The page's navigation keys SHALL NOT act while a form is open.

#### Scenario: Pick by number
- **WHEN** a single-select question form is open and the reader presses `2`
- **THEN** the second option is chosen and the answer is sent

### Requirement: The asked state follows the ask
The banner and form SHALL disappear within 2 seconds of the ask closing anywhere (answered, cancelled, or session ended). A form closed by another surface's answer SHALL say where it was answered.

#### Scenario: Answered on the phone while the form is open
- **WHEN** the desktop form is open and the reader answers on the phone
- **THEN** the desktop form closes, showing briefly "answered on the phone"

### Requirement: Working indicator
While the session index reads `working`, the page SHALL show a spinner with the label "Working…" at the end of the conversation, after the live turn. It SHALL go away when `working` turns false. It SHALL be announced politely to assistive technology, and with reduced motion it SHALL show without spinning. The desktop page and the embed SHALL both show it.

#### Scenario: Reply loading
- **WHEN** Claude is in a turn and the reader is following the end
- **THEN** the spinner shows below the newest content and stays in view as content grows

#### Scenario: Turn ends
- **WHEN** the turn completes or is interrupted
- **THEN** the spinner goes away within 1 second

#### Scenario: Idle session
- **WHEN** the page opens on a session whose last turn is sealed
- **THEN** no spinner shows

#### Scenario: On the phone
- **WHEN** the conversation is shown in the phone layout with the composer bar open
- **THEN** the spinner sits at the end of the conversation, above the composer bar, and is not covered by it

#### Scenario: Reduced motion
- **WHEN** the reader's system asks for reduced motion
- **THEN** the indicator shows "Working…" with a still mark instead of a spinning one

### Requirement: Prompts show their attachments
A prompt sent with attachments SHALL show them under its text: images as thumbnails, other files as chips with name, kind and size. They SHALL stay visible when a long prompt is collapsed. Thumbnails SHALL load only for turns near the screen and SHALL take the same room before and after loading, so the scroll position does not move.

#### Scenario: Prompt with a screenshot and a log
- **WHEN** a turn's prompt was sent with a screenshot and a log file
- **THEN** the prompt shows the typed text, then the screenshot's thumbnail and a chip naming the log, and no attachment block text

#### Scenario: Thumbnail loads late
- **WHEN** a thumbnail finishes loading while the reader reads a later turn
- **THEN** the content on screen does not move

#### Scenario: Attachment removed by retention
- **WHEN** a prompt's attachment is no longer stored
- **THEN** its place shows the name marked as no longer available, and it cannot be opened

### Requirement: Opening an attachment
Activating an image attachment SHALL open it in a viewer over the page at the size that fits the window, with its name, a way to step through the prompt's other images and a close control. The viewer SHALL trap focus, close with Esc and return focus to the thumbnail, and page keys SHALL NOT act while it is open. A text attachment SHALL open as plain text, never rendered as a page. A PDF SHALL open in the system's or browser's PDF viewer.

#### Scenario: View a screenshot full size
- **WHEN** the reader clicks a prompt's thumbnail, presses the right arrow, then Esc
- **THEN** the image shows large, the prompt's next image shows, the viewer closes, and focus is back on the thumbnail with the scroll position unchanged

#### Scenario: HTML in a text attachment
- **WHEN** the reader opens a text attachment whose content is HTML with a script
- **THEN** the markup shows as text and no script runs

#### Scenario: PDF
- **WHEN** the reader activates a PDF chip
- **THEN** the PDF opens in a PDF viewer outside the conversation, and the conversation stays where it was

### Requirement: Attachment-only prompts are labelled
A prompt that has attachments and no text SHALL be labelled by its attachments wherever a prompt's text stands for the turn: the sticky prompt bar, the turns list and search results. A prompt with text and attachments SHALL keep its text as the label, with a mark that it carries attachments in the turns list.

#### Scenario: PDF sent alone
- **WHEN** a turn's prompt is one PDF with no text
- **THEN** the turns list and the sticky bar show the PDF's name in place of an empty line

### Requirement: Attachment reads are named
A tool call that reads one of its turn's attachments SHALL show the attachment's name in place of its storage path.

#### Scenario: Claude reads the photo
- **WHEN** Claude reads the attached `wiring.jpg` at the start of a turn
- **THEN** the tool call shows as reading `wiring.jpg`, marked as an attachment

### Requirement: Attachments follow theme and motion settings
Attachment chips, thumbnails, the drop target and the viewer SHALL use the page's dark and light themes, and SHALL show without movement when the reader prefers reduced motion: upload progress SHALL then show as a still figure.

#### Scenario: Reduced motion
- **WHEN** the reader's system asks for reduced motion and an upload is running
- **THEN** the chip shows the percentage sent with no spinning or sliding, and the viewer opens and closes without a transition

#### Scenario: Light theme
- **WHEN** the page is in the light theme and a prompt has a white screenshot attached
- **THEN** the thumbnail has a visible edge against the page

### Requirement: Status line on the page
When the session has a status, the page SHALL show it as one status line docked directly above the composer, or at the bottom of the page when there is no composer. It SHALL be visible without opening the header and SHALL keep one fixed height. A session with no status SHALL show no status line and leave no gap for one.

#### Scenario: Running session
- **WHEN** the reader opens the page of a running session that has reported its status
- **THEN** the status line shows above the composer with the header still collapsed, and the newest turn's last line is not covered by it

#### Scenario: Ended session without a composer
- **WHEN** the reader opens a session whose agent is gone, so the page has no composer
- **THEN** the status line shows at the bottom edge of the page with the session's last figures

#### Scenario: Session that never reported
- **WHEN** the session's index carries no status
- **THEN** the page shows no status line, and the composer sits where it did before this change

#### Scenario: Mounted in a host application
- **WHEN** the conversation is mounted in a host application's element
- **THEN** the status line shows inside the mounted conversation, and no element of the host page outside it changes its look

### Requirement: Status line content
The status line SHALL show, from the session's status: the model's name with Thinking, Fast, the effort level and the auto-compact window when the status has them; the context meter; the 5-hour and weekly limit meters, or the cost when there are no limits; the account's email; and the worktree with its branch when the status has one. A figure the status lacks SHALL be left out, not shown as zero.

#### Scenario: Subscription session with everything
- **WHEN** the status says Opus 5.5, thinking on, fast on, effort high, a 300000-token auto-compact window, a 42% fill, the 5-hour window at 62% and the weekly at 41%
- **THEN** the line reads "Opus 5.5", "Thinking", "Fast", "High", "300K", a context meter with "42%", "5h 62%" and "wk 41%", and the account's email

#### Scenario: Narrow window
- **WHEN** the page is too narrow for every part
- **THEN** the line stays one row and drops, in this order, the email, the worktree, the share text, the auto-compact window and the Thinking and Fast tags, and it always keeps the model's name, the context percentage and the limit percentages

#### Scenario: No effort for the model
- **WHEN** the status carries no effort level
- **THEN** the model label shows no effort tag

### Requirement: Context meter
The context meter SHALL be a bar that fills toward the point where Claude Code compacts, with the fill percentage as text beside it. The filled part SHALL run from green through yellow and orange to red, as the terminal status line's bar does, and the percentage SHALL take the tone of the level reached. When auto-compact is off, the meter SHALL say "AC off". An unknown fill SHALL show as an empty bar and "—".

#### Scenario: Half way to compaction
- **WHEN** the fill is 50%
- **THEN** the bar is half filled, ending in the orange part of the scale, and "50%" shows beside it in the orange tone

#### Scenario: Auto-compact off
- **WHEN** the status says auto-compact is off and the fill against the model's window is 12%
- **THEN** the meter shows "12%" and "AC off"

#### Scenario: Just compacted
- **WHEN** the status has no context tokens yet
- **THEN** the bar is empty and the text is "—", not "0%"

### Requirement: Limit meters
Each of the 5-hour and weekly limits SHALL show as a labelled bar ("5h", "wk") with the account's percentage as text. This session's share SHALL show as a distinct segment inside the bar's filled part, and as text where there is room. A limit at 80% or more SHALL also show the time left until it resets. An unknown share SHALL show no segment and no number.

#### Scenario: Share known
- **WHEN** the 5-hour window is at 62% and this session's share is 4.2 points
- **THEN** the bar is filled to 62%, its first 4.2 points are the stronger segment, and the text reads "62%" with "4.2% here" where there is room

#### Scenario: Share not learned yet
- **WHEN** the weekly window is at 41% and the share is unknown
- **THEN** the bar is filled to 41% in one tone, and no share is shown

#### Scenario: Close to the limit
- **WHEN** the 5-hour window is at 86% and resets in 2 hours 14 minutes
- **THEN** the line shows "5h 86%" and "2h 14m"

#### Scenario: The window has reset
- **WHEN** the reading's reset time has passed and no newer reading has arrived
- **THEN** the limit shows "reset" in place of its old percentage, with an empty bar and no share

### Requirement: Cost in place of limits
When the status carries no 5-hour or weekly window, the status line SHALL show the session's cost in their place, to the cent, marked as an estimate. When the status carries neither, the line SHALL show neither. With limits present, the cost SHALL show in the status details only.

#### Scenario: API key session
- **WHEN** the status has no limit windows and a cost of 1.234 dollars
- **THEN** the line shows "≈ $1.23" where the limit meters would be

#### Scenario: Partly unknown prices
- **WHEN** the cost is flagged as partly priced at another model's rates
- **THEN** the cost shows as "≈ $1.23+", and the details say that part of it was priced at another model's rates

### Requirement: Status details
Activating the status line by pointer, by keyboard focus and Enter, or by the `s` key SHALL open a details panel above it. The panel SHALL list every figure of the status in full, including those the line dropped for room. Escape or a click outside SHALL close it and return focus to where it was.

#### Scenario: Context in full
- **WHEN** the reader opens the details with 112400 tokens used, a threshold of 267000, an auto-compact window of 300000 and a model window of 1000000
- **THEN** the panel shows "112K of 267K tokens", "compacts at 267K", "window 300K" and "model window 1M"

#### Scenario: Limits in full
- **WHEN** the reader opens the details of a session with both limit windows
- **THEN** each limit shows its percentage, this session's share or "not known yet", the reset time in the reader's local time with the time left, and how long ago it was read

#### Scenario: Account, cost and worktree
- **WHEN** the status carries an email, a cost and a worktree
- **THEN** the panel shows the full email, the cost marked as an estimate, the model's id, and the worktree's path and branch

#### Scenario: Closing by key
- **WHEN** the reader presses Escape with the panel open
- **THEN** the panel closes, focus returns to the element that had it, and the conversation has not scrolled

### Requirement: Old figures are marked
The page SHALL mark figures that may no longer be true, using its own clock. A limit reading older than 15 minutes SHALL be shown muted, with its age in the details. When the session is not working and its status is older than 15 minutes, the whole line SHALL be shown muted with the time it was read. Countdowns and ages SHALL advance without a new status arriving.

#### Scenario: Session ended yesterday
- **WHEN** the reader opens a session whose last status was read yesterday at 14:32
- **THEN** the line is muted, and the line and the details say "as of yesterday 14:32"

#### Scenario: Stale limit beside a fresh context
- **WHEN** Claude is working, the context was read seconds ago and the weekly limit was read 40 minutes ago
- **THEN** the context meter is at full strength, the weekly meter is muted, and the details say it was read 40 minutes ago

#### Scenario: Countdown without events
- **WHEN** a limit shows "2h 14m" and five minutes pass with no status event
- **THEN** it shows "2h 9m"

### Requirement: Status updates in place
A new status SHALL update the line and an open details panel in place, within a second of the event. It SHALL NOT move the conversation's scroll position, re-render turns, steal focus or close the panel. After a reconnect, the line SHALL show the status the daemon then serves.

#### Scenario: Turn ends while reading
- **WHEN** a status event raises the fill from 42% to 47% while the reader is scrolled up in an older turn
- **THEN** the meter and its text change to 47% and the reader's position is unchanged

#### Scenario: Reconnect
- **WHEN** the page's event stream reconnects after the status changed
- **THEN** the line shows the current status without a reload

### Requirement: Status is readable without colour
Every figure the status line shows by colour or bar length SHALL also be present as text. Text and meters SHALL keep at least WCAG AA contrast in the dark and the light theme, muted figures included. The line SHALL have an accessible name that states its figures, and the details SHALL expose each meter with its value. Ordinary updates SHALL NOT be announced; a context or limit meter reaching 90% SHALL be announced once, politely.

#### Scenario: Light theme
- **WHEN** the reader switches to the light theme with the context at 35%
- **THEN** the percentage text has a contrast of at least 4.5:1 against the line's background, and the bar's outline is visible against it

#### Scenario: Screen reader on the line
- **WHEN** a screen reader user focuses the status line
- **THEN** it is announced as a button named with the model, the context percentage, each limit's percentage and that it opens the details

#### Scenario: Context nearly full
- **WHEN** the fill goes from 88% to 91%
- **THEN** assistive technology announces once that the context is at 91% of the auto-compact point, and later updates above 90% are not announced again

### Requirement: Status respects reduced motion
A meter's change MAY be eased over a short transition, and the details panel MAY ease in. With the reader's reduced-motion setting on, meters and the panel SHALL change without animation. The status line SHALL never pulse, blink or spin.

#### Scenario: Reduced motion
- **WHEN** the reader's system asks for reduced motion and the fill changes
- **THEN** the bar takes its new length at once, and opening the details shows the panel without a slide or fade
