# Spec Delta

## ADDED Requirements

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
