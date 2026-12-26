# Spec Delta

## ADDED Requirements

### Requirement: Status gauge in the composer
The gauge SHALL show the context's fill as a ring with its percentage, and each limit at 80% or more; the other limits SHALL show while the composer is open with room for them. Below 470 pixels a limit at 80% or more MAY be a mark on the ring, and the open composer MAY drop the percentage. The model SHALL show once in the composer. An unknown context SHALL be an empty ring in a neutral colour. The gauge SHALL open the status details, and its accessible name SHALL state every figure.

#### Scenario: Limit nearly used
- **WHEN** the 5-hour limit is at 91% and the composer is at rest in a wide window
- **THEN** the gauge reads "5h 91%" with the time left, next to the context's percentage

#### Scenario: Fresh session
- **WHEN** no context reading exists yet
- **THEN** the gauge shows an empty ring and "—", without the colour of a healthy fill

## MODIFIED Requirements

### Requirement: Status line on the page
When the session has a status, the page SHALL show it: on the desktop as a gauge inside the composer, on the phone as one status line docked directly above the composer, and on both as one status line at the bottom of the page when there is no composer. It SHALL be visible without opening the header, and the line SHALL keep one fixed height. A session with no status SHALL show no status line and leave no gap for one.

#### Scenario: Running session
- **WHEN** the reader opens the page of a running session that has reported its status
- **THEN** the context's percentage shows in the composer with the header still collapsed, and the newest turn's last line is not covered by it

#### Scenario: Ended session without a composer
- **WHEN** the reader opens a session whose agent is gone, so the page has no composer
- **THEN** the status line shows at the bottom edge of the page with the session's last figures

#### Scenario: Session that never reported
- **WHEN** the session's index carries no status
- **THEN** the page shows no status line, and the composer has no gauge

#### Scenario: Mounted in a host application
- **WHEN** the conversation is mounted in a host application's element
- **THEN** the status shows inside the mounted conversation, and no element of the host page outside it changes its look
