# Spec Delta

## ADDED Requirements

### Requirement: Desktop composer folds and opens in place
On the desktop the composer SHALL float over the page's bottom as one line while it is at rest, and open into a card with a toolbar when its field takes the focus or it holds text, attachments or notes. It SHALL stay open while the focus is inside it or one of its pickers is open. It SHALL NOT fold between a pointer's press and its release.

#### Scenario: Open and fold
- **WHEN** the reader presses `i` and then Esc with nothing typed
- **THEN** the composer opens with Attach and Send showing, and folds back to one line

#### Scenario: Draft kept
- **WHEN** the reader leaves the composer with text in it
- **THEN** it stays open, with the text and Send showing

#### Scenario: Narrow pane
- **WHEN** the page is 380 pixels wide, in bypass mode, with a send queued, a file attached and Claude working
- **THEN** no control overlaps another or leaves the composer, and the mode chip still reads "Bypass"

### Requirement: The composer's border carries no state
The desktop composer's border SHALL look the same at rest, focused, in every permission mode and while Claude works. Bypass mode SHALL be shown by a red chip with its name, whether the composer is folded or open.

#### Scenario: Switch to bypass
- **WHEN** the mode becomes bypass permissions
- **THEN** the mode chip turns red and names it, and the border does not change

## MODIFIED Requirements

### Requirement: Composer on the conversation page
The conversation page SHALL show a composer at the bottom of a live session's page while agents-bridge can reach its agent: the viewer is connected to the bridge, and at least one of the agent's ops is available. It SHALL be collapsed to one line until it is focused or holds something to send, and grow with its text up to a third of the window. Ended sessions, sessions with no reachable agent, and every session when agents-bridge is not running SHALL show no composer.

#### Scenario: Live session
- **WHEN** the page of a running session whose agent is linked to the bridge is open
- **THEN** a one-line composer is shown at the bottom and does not cover the newest turn

#### Scenario: Ended session
- **WHEN** the page of a session whose agent has exited is open
- **THEN** no composer is shown

#### Scenario: Bridge not running
- **WHEN** agents-bridge is not installed or not running
- **THEN** no composer is shown, and the page otherwise works as before

### Requirement: Controls row
For a live session whose controls are available, the composer SHALL show a controls row with a mode chip and a model chip. The mode chip SHALL name the session's permission mode; while the desktop composer rests or has little room it MAY show a short name or, for every mode but bypass, its icon alone, with the full name as its accessible name. Where it shows, the model chip SHALL name the model setting and the effort level, and mark thinking when it is on. Both SHALL follow the `controls` event, so a change made in the terminal shows without a reload.

#### Scenario: Current values
- **WHEN** the page of a session in plan mode on `opus` at effort `high` opens and the reader focuses the composer
- **THEN** the mode chip reads "Plan" and the model chip reads "opus · high"

#### Scenario: Changed in the terminal
- **WHEN** the person presses Shift+Tab in the terminal and the mode becomes `acceptEdits`, with the composer open
- **THEN** the mode chip reads "Accept edits" within a second, with no reload

### Requirement: Sending
Cmd+Enter or Ctrl+Enter in the composer SHALL submit its text as the agent's next prompt. Alt+Enter SHALL steer the running turn, and only when the agent supports steering. The composer SHALL also show a Send button, and, while Claude works and the agent supports steering, a Steer button, which act as these keys do. The desktop composer MAY hide both while it rests with nothing to send. On success the composer SHALL clear and the page SHALL keep following the conversation. On failure the text SHALL stay in the composer with the reason shown.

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

### Requirement: Stop button
While Claude works on a turn in a live session whose controls are available, the composer SHALL show a Stop button next to Send. Send and Steer SHALL stay, because a prompt sent meanwhile is still queued or steered. Pressing Stop SHALL send one Stop request and show the button as "Stopping…" and disabled until the turn ends or the request fails. The button SHALL go away when Claude is no longer working. Queued sends SHALL stay listed.

#### Scenario: Stop while Claude works
- **WHEN** Claude is mid-turn and the reader presses Stop
- **THEN** the button reads "Stopping…", and it disappears together with the "Working…" indicator when the turn ends

#### Scenario: Idle
- **WHEN** Claude is idle
- **THEN** no Stop button shows, and Send keeps its place at the end of the toolbar

#### Scenario: A queued send remains
- **WHEN** the reader stops a turn while one send is queued
- **THEN** the queued line stays visible until that prompt enters Claude

#### Scenario: Stop fails
- **WHEN** the Stop request is answered with an error or times out
- **THEN** the button is enabled again and the reason shows in the composer
