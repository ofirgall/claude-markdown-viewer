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
