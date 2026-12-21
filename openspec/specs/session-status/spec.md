# session-status Specification

## Purpose
A Claude Code session's status: the model and how it runs, the context fill toward auto-compact, the rate limits and the session's share of them, the cost, the account and the worktree. Each figure is read from the engine as a value and derived in one place, so every page shows the same figures as the terminal status line.

## Requirements

### Requirement: Status is read as values from the engine
The mod SHALL build the session's status from structured values that Claude Code gives it. It SHALL NOT parse the terminal status line's text or run the user's status line command. The status SHALL be reported whether or not a `statusLine` command is configured.

#### Scenario: No status line configured
- **WHEN** a session runs with no `statusLine` setting
- **THEN** its page still receives the model, context, rate-limit and account figures

#### Scenario: Status line script changed
- **WHEN** the user edits or removes `~/.claude/statusline-command.sh`
- **THEN** the figures the page shows don't change, apart from the share estimate, which stays computed from the shared ledger

### Requirement: Model label figures
The status SHALL carry the main loop's model id and display name, whether thinking is on, whether fast mode is on, and the effort level of the latest main-loop request. A figure the engine doesn't give SHALL be absent, not guessed.

#### Scenario: Effort changed mid-session
- **WHEN** the user runs `/effort low` and sends a prompt
- **THEN** the status reports effort `low` after the turn's first model request

#### Scenario: Model without effort
- **WHEN** the session's model takes no effort setting
- **THEN** the status carries no effort

### Requirement: Context fill toward the auto-compact threshold
The status SHALL carry the context tokens of the latest main-loop response and the model's window. It SHALL also carry the auto-compact window, the threshold at which Claude Code compacts, and whether auto-compact is on, all as Claude Code resolves them. The fill SHALL be the tokens as a percentage of that threshold, capped at 100, or of the model window when auto-compact is off.

#### Scenario: Auto-compact window set in settings
- **WHEN** `autoCompactWindow` is 300000 for a model with a 1,000,000-token window and no override is set
- **THEN** the auto-compact window is 300000, the threshold is 267000, and 133500 used tokens show as 50%

#### Scenario: Per-model setting in a project file
- **WHEN** the user settings give `autoCompactWindow` 1000000 for the model and the project's `.claude/settings.json` gives a top-level `autoCompactWindow` of 400000
- **THEN** the auto-compact window is 400000, as the status line script resolves it

#### Scenario: Percentage override
- **WHEN** `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` is 50 and the auto-compact window is 300000
- **THEN** the threshold is 140000

#### Scenario: Auto-compact off
- **WHEN** `autoCompactEnabled` is false
- **THEN** the status says auto-compact is off, and the fill is measured against the model's window

#### Scenario: Fresh or just compacted session
- **WHEN** no response has reported context tokens yet
- **THEN** the fill is unknown, not 0%

### Requirement: Account-wide rate limits
The status SHALL carry the 5-hour and weekly rate-limit windows, each with its percentage used, its reset time and when it was read. Because the limits belong to the account, the daemon SHALL serve each session the freshest reading of any session that shares its Claude configuration directory.

#### Scenario: Idle session beside a busy one
- **WHEN** session A has been idle for an hour and session B, in the same config directory, just read the 5-hour window at 62%
- **THEN** session A's page shows the 5-hour window at 62%

#### Scenario: No subscription limits
- **WHEN** the session authenticates with an API key and reports no rate-limit windows
- **THEN** the status carries no windows and does carry the session's cost

### Requirement: Session's share of the limits
For each limit window, the daemon SHALL estimate how many points this session used: its spend in the current window times the rate (points per dollar) learned from past windows. It SHALL keep the status line script's ledger file in the config directory, in the same format and under the same lock. Until the ledger has learned a rate, the share SHALL be unknown.

#### Scenario: Terminal and page agree
- **WHEN** the status line script and the daemon both update the ledger for the same session
- **THEN** the share the page shows matches the share the terminal shows to within the rounding of their displays, and neither writer counts the session's spend twice

#### Scenario: New window
- **WHEN** the 5-hour window's reset time moves forward
- **THEN** the ledger banks the old window's points and spend into its history, and every session's share of the new window starts at 0

#### Scenario: Not learned yet
- **WHEN** the ledger has less than $0.50 of spend with a rise in the limits to learn from
- **THEN** the share is reported as unknown

### Requirement: Cost
The status SHALL carry the session's estimated cost in US dollars as Claude Code totals it, with a flag when part of it was priced at another model's rates. Wherever the cost is shown, it SHALL be marked as an estimate.

#### Scenario: API key session
- **WHEN** a session with no subscription limits has spent $1.234
- **THEN** the status carries a cost of 1.234 dollars

### Requirement: Account
The status SHALL carry the email address of the account the session is signed in with, when the session has one. The email SHALL NOT be written to the daemon's or the mod's logs.

#### Scenario: Signed in with a subscription
- **WHEN** the session runs on a claude.ai login
- **THEN** the status carries that login's email

#### Scenario: API key
- **WHEN** the session runs with an API key and no login
- **THEN** the status carries no email

### Requirement: Worktree
The status SHALL carry the git worktree the session works in, with its directory name, its path and its branch, when that worktree differs from the one the session started in. Otherwise it SHALL carry none.

#### Scenario: Session moved into a worktree
- **WHEN** a session started in `~/repo` enters the worktree `~/repo/.claude/worktrees/fix-x` on branch `fix-x`
- **THEN** the status carries the worktree `fix-x`, its path and the branch `fix-x`

#### Scenario: Main checkout
- **WHEN** the session works in the checkout it started in
- **THEN** the status carries no worktree

### Requirement: Status stays current
The mod SHALL report the status at session start and resume, after each main-loop model request, at each turn's end, when a rate-limit window moves, and after compaction. It SHALL send a report only when a figure changed, at most once a second, with the latest figures winning.

#### Scenario: Turn ends
- **WHEN** a turn completes and its context tokens changed
- **THEN** the page receives the new fill within 2 seconds

#### Scenario: Long tool-heavy turn
- **WHEN** a turn makes 30 model requests in 20 seconds
- **THEN** the daemon receives at most 21 status reports for it, and the last one carries the final request's figures
