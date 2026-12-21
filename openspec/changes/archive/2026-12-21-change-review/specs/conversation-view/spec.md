# Spec Delta

## MODIFIED Requirements

### Requirement: Tool calls
Consecutive tool calls SHALL fold into a group showing the count, the tool names, failures and the running call. Each call SHALL open to its input and output, fetched when opened; an edit call that changed a file SHALL open to the diff of its change instead, with its input and output one step further inside it. A key or button SHALL expand or collapse all calls.

#### Scenario: Opening a call
- **WHEN** the reader opens a collapsed tool call
- **THEN** its input and output load and show inside it

#### Scenario: Running call
- **WHEN** a call in a group is still running
- **THEN** the group shows it as running

#### Scenario: Opening an edit call
- **WHEN** the reader opens a collapsed Edit call that changed a file
- **THEN** the edit's diff loads and shows inside it, and its input and output load when the reader asks for them
