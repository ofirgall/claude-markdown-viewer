# Spec Delta

## MODIFIED Requirements

### Requirement: Tool calls
Consecutive tool calls SHALL fold into a group showing the count, the tool names, failures and the running call. A call that started or resumed an agent SHALL stand outside the groups, as a row of its own between them. Each call SHALL open to its input and output, fetched when opened; an edit call that changed a file SHALL open to the diff of its change instead, with its input and output one step further inside it. A key or button SHALL expand or collapse all calls; it SHALL leave agents' steps closed.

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
