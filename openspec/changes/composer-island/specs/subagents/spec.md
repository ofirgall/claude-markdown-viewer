# Spec Delta

## MODIFIED Requirements

### Requirement: Running agents indicator
While at least one agent of the session is running, the page SHALL show a small indicator with the count of running agents, visible without opening anything and wherever the reader has scrolled. Activating it SHALL open the agents list. It SHALL be absent when no agent is running. It SHALL NOT cover the composer's other controls, the asking banner or the new-output pill.

#### Scenario: Background agent after the turn ended
- **WHEN** Claude's turn ended and one background agent still runs
- **THEN** the indicator shows one running agent, although no "Working…" shows

#### Scenario: Last agent finishes
- **WHEN** the only running agent completes
- **THEN** the indicator goes away within two seconds

### Requirement: The indicator stacks with the bottom bars
On the desktop the running agents indicator SHALL be a chip inside the composer. On the phone, and without a composer, it SHALL sit above the composer, the asking banner and any status strip, and move with them. On the phone it SHALL be hidden while the composer is focused, while a file, the review or an agent sheet is open, and SHALL NOT overlap the new-output pill on a 375-pixel-wide screen.

#### Scenario: Ask banner appears
- **WHEN** an ask opens while the indicator shows on the phone
- **THEN** the indicator moves up above the banner

#### Scenario: Keyboard open
- **WHEN** the reader focuses the composer on the phone
- **THEN** the indicator is hidden until the composer loses the focus
