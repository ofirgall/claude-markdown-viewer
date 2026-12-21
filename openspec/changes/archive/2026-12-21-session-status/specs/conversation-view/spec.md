# Spec Delta

## ADDED Requirements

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
