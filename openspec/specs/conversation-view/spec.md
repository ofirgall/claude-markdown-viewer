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
Consecutive tool calls SHALL fold into a group showing the count, the tool names, failures and the running call. Each call SHALL open to its input and output, fetched when opened. A key or button SHALL expand or collapse all calls.

#### Scenario: Opening a call
- **WHEN** the reader opens a collapsed tool call
- **THEN** its input and output load and show inside it

#### Scenario: Running call
- **WHEN** a call in a group is still running
- **THEN** the group shows it as running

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
