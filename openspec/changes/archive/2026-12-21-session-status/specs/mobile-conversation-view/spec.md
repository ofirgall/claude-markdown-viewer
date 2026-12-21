# Spec Delta

## ADDED Requirements

### Requirement: Status strip on the phone
In the phone layout, the session's status SHALL show as one compact row directly above the composer bar, or at the bottom of the screen when there is no composer. The strip SHALL hold the model's name, the effort level, the context meter with its percentage, and the 5-hour and weekly meters with their percentages, or the cost when there are no limits. It SHALL never wrap or scroll sideways, and the header SHALL stay as it is.

#### Scenario: iPhone 13 mini
- **WHEN** the conversation shows in the phone layout on a 375×812 screen with a full subscription status
- **THEN** the strip is one row at most 32 px tall above the composer, the page has no horizontal scroll, and the header has the same rows as without a status

#### Scenario: Long model name
- **WHEN** the model's name and effort do not fit beside the meters
- **THEN** the effort tag is dropped and then the name is cut with an ellipsis, and the context and limit percentages stay whole

#### Scenario: API key session
- **WHEN** the status has no limit windows and a cost
- **THEN** the strip shows the model, the context meter and "≈ $1.23"

### Requirement: The strip gives way to the keyboard
While the composer has focus or the on-screen keyboard is open, the phone layout SHALL hide the status strip, so the conversation keeps its room above the bar. It SHALL also hide while an edited file, a full-screen diagram or an ask's sheet is open. The strip SHALL return when they close, without moving the reader's place in the conversation.

#### Scenario: Typing a prompt
- **WHEN** the reader taps the composer on a 375×812 screen and the keyboard opens
- **THEN** the strip is not shown, and the composer bar sits directly above the keyboard as before

#### Scenario: Done typing
- **WHEN** the composer loses focus and the keyboard closes
- **THEN** the strip shows again above the collapsed bar, and the conversation is at the place it was

### Requirement: Status sheet on the phone
A tap on the status strip SHALL open the status details as a sheet from the bottom, with every figure in full: the model label, context tokens and thresholds, each limit with this session's share and its reset time, the cost, the account's email and the worktree. A tap on the backdrop, the sheet's close button or a downward swipe on its handle SHALL close it. Its controls SHALL be at least 44 px tall.

#### Scenario: Open and close
- **WHEN** the reader taps the strip, reads the sheet and taps the backdrop
- **THEN** the sheet closes and the conversation is at the same scroll position as before

#### Scenario: Email and worktree
- **WHEN** the status carries an email and a worktree, which the strip does not show
- **THEN** the sheet shows the full email, and the worktree's name, path and branch

#### Scenario: Status changes while the sheet is open
- **WHEN** a status event arrives while the sheet is open
- **THEN** the sheet's figures update in place and the sheet stays open

### Requirement: The strip stacks with the bottom bars
In the phone layout, the asking banner SHALL sit above the status strip, and the follow pill and the working indicator SHALL stay visible above both. The conversation's bottom inset SHALL include the strip, so the newest line is never under it.

#### Scenario: Ask while the strip shows
- **WHEN** an ask opens while the strip shows
- **THEN** the banner shows above the strip, the strip above the composer, and none overlaps another

#### Scenario: Following a live turn
- **WHEN** Claude is working and the reader is following
- **THEN** the working indicator shows above the strip, and the last line of the reply is fully visible
