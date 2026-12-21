# change-review Specification

## Purpose
Lets a person review the changes made in a Claude Code session, per edit, per turn, per file and for the whole working tree or branch, from the conversation page on the desktop and on the phone.

## Requirements

### Requirement: Each edit call's change is recorded
For every successful Edit, Write, MultiEdit or NotebookEdit call, the daemon SHALL record the change it made to its file: the file path, whether the file was created or updated, and the changed lines as diff hunks. The source SHALL be the patch Claude Code recorded for the call. Failed calls and edits held for review without being written SHALL have no change.

#### Scenario: Edit with a recorded patch
- **WHEN** Claude's Edit call succeeds and Claude Code recorded a patch for it
- **THEN** the call's change holds that patch's hunks with their line numbers and its added and removed line counts

#### Scenario: The person changed the proposed edit
- **WHEN** the person modified Claude's proposed edit before accepting it
- **THEN** the change shows what was written to the file, not what Claude proposed

#### Scenario: Replace all
- **WHEN** an Edit call replaces every occurrence of a string
- **THEN** the change holds one hunk per changed place in the file

#### Scenario: New file
- **WHEN** a Write call creates a file
- **THEN** the change marks the file as created and every line as added

#### Scenario: Failed edit
- **WHEN** an Edit call fails (for example the old string was not found)
- **THEN** the call has no change and adds nothing to any turn's or file's changes

### Requirement: Changes are reconstructed when no patch was recorded
When Claude Code recorded no patch for a successful edit call (a headless session, a session stored before this feature, a write whose previous content was too large), the daemon SHALL reconstruct the change from the call's input and mark it as not located: its lines are right but their position in the file is unknown.

#### Scenario: Edit without a recorded patch
- **WHEN** an Edit call succeeded and its stored result holds no patch
- **THEN** its change shows the old string as removed and the new string as added, marked as not located

#### Scenario: Turn stored before the feature
- **WHEN** a person reviews a turn that the daemon sealed before it recorded changes
- **THEN** the turn's edits are shown, reconstructed from their inputs and marked as not located

#### Scenario: Notebook cell
- **WHEN** a NotebookEdit call replaces, inserts or deletes a cell
- **THEN** its change shows the cell's old and new source as removed and added lines

### Requirement: A turn's changes
The daemon SHALL serve, for any turn, the files its edit calls changed, in first-edit order. Each file SHALL carry its edits in call order and, when the file's content before the turn's first edit and after its last edit are known, the turn's net diff for that file with its added and removed line counts.

#### Scenario: A file edited three times in one turn
- **WHEN** Claude edits one file three times in a turn and the file's content was recorded
- **THEN** the turn's changes show one net diff for that file and the three edits in order

#### Scenario: Net change not known
- **WHEN** a file's content before or after the turn's edits is not known
- **THEN** the file carries its edits in order and no net diff, and says so

#### Scenario: Changed between Claude's edits
- **WHEN** a file changed on disk between two of Claude's edits in a turn (for example by a formatter run from Bash)
- **THEN** the net diff includes that change and the file is marked as also changed outside Claude's edits

#### Scenario: Turn with no edits
- **WHEN** a person asks for the changes of a turn whose calls edited nothing
- **THEN** the answer is an empty file list, not an error

### Requirement: A sealed turn's changes never change
The changes of a sealed turn at a given revision SHALL never change and SHALL be served with cache headers that let the client keep them indefinitely. The live turn's changes SHALL be served fresh and SHALL follow the live turn as it grows.

#### Scenario: Reopening a sealed turn's review
- **WHEN** a page asks again for a sealed turn's changes at the same revision
- **THEN** the client's cached copy is used without transferring the changes again

#### Scenario: Live turn edits a file
- **WHEN** the live turn makes a new successful edit while its changes are shown
- **THEN** a fetch after the next live update includes that edit

### Requirement: A file's changes across the session
The daemon SHALL serve, for a file Claude edited in the session, each turn's change to it in turn order and, when known, the file's net diff from before Claude's first edit in the session to after its last. Only files in the session's edited-files list SHALL be served.

#### Scenario: File edited in turns 2, 5 and 9
- **WHEN** a person reviews that file across the session
- **THEN** they get turn 2's, turn 5's and turn 9's changes in that order and the session's net diff for the file

#### Scenario: A path Claude never edited
- **WHEN** a client asks for the session changes of a path not in the edited-files list
- **THEN** the daemon answers not found and reads nothing from disk

### Requirement: Working tree and branch diff
The daemon SHALL serve the git diff of the session's workspace against one of two bases: `HEAD` (uncommitted changes, staged or not) or the branch's base (where the current branch left the repository's default branch, so the branch's commits and uncommitted changes together). Untracked files that git does not ignore SHALL count as added.

#### Scenario: Uncommitted changes
- **WHEN** a person asks for the working tree diff against `HEAD`
- **THEN** they get every modified, added, deleted, renamed and untracked file with its status and added and removed line counts

#### Scenario: Branch with commits
- **WHEN** Claude committed twice on a feature branch and left further edits uncommitted
- **THEN** the diff against the branch's base includes both commits' changes and the uncommitted edits

#### Scenario: Changes made with Bash
- **WHEN** Claude changed a file with a Bash command and not with an edit tool
- **THEN** the file appears in the working tree diff

#### Scenario: On the default branch
- **WHEN** the workspace is on the default branch
- **THEN** the branch base is the branch's upstream when it has one, else `HEAD`, and the answer names which base was used

### Requirement: Workspace diff summary first, file hunks on demand
The working tree diff SHALL be served as a summary (base commit and label, files with status, old path for renames, counts, binary flag) and, separately, one file's hunks when asked for. A file's hunks SHALL be served only for a path that is in the summary for that base.

#### Scenario: Large branch
- **WHEN** the branch changed 300 files and the person opens the review
- **THEN** the summary arrives without any file's hunks, and a file's hunks are fetched when it is opened

#### Scenario: A path not in the diff
- **WHEN** a client asks for the hunks of a path that the summary for that base does not list
- **THEN** the daemon answers not found and runs no git command for it

### Requirement: Workspace diff is unavailable when there is no repository
When the session has no known workspace, the workspace is gone, or it is not inside a git repository, the daemon SHALL answer the working tree diff with an "unavailable" result that says why, and the per-turn and per-file changes SHALL still be served.

#### Scenario: Not a git repository
- **WHEN** a person asks for the working tree diff of a session whose workspace is not in a git repository
- **THEN** the answer says the workspace is not a git repository, and the turn and file changes still work

### Requirement: One diff shape everywhere
Every diff the daemon serves (an edit's change, a turn's net diff, a file's session diff, a working tree file) SHALL use one shape: the path, the old path for a rename, a status (added, modified, deleted, renamed, untracked), added and removed line counts, and hunks with old and new start lines and counts and lines marked as context, added or removed.

#### Scenario: Same rendering code for every source
- **WHEN** a page renders an edit's change and a working tree file's diff
- **THEN** both arrive in the same structure, with no unified diff text to parse

#### Scenario: Binary file
- **WHEN** the working tree diff includes a binary file
- **THEN** the file is listed with its status and a binary flag and no hunks

#### Scenario: Missing newline at end of file
- **WHEN** a changed file has no newline at its end
- **THEN** the diff marks the affected line so the page can say so

### Requirement: Diff size limits
The daemon SHALL cap what one diff response carries and mark what it left out. A file's diff SHALL stop at a line limit and say how many lines it holds in all. A working tree summary SHALL stop at a file limit and say how many files there are. A client SHALL be able to ask for one file's diff in full, up to a higher hard cap.

#### Scenario: Huge generated file
- **WHEN** a file's diff has 40,000 changed lines
- **THEN** the response carries the first lines up to the limit, says it was truncated and gives the total, and the page can ask for more up to the hard cap

#### Scenario: Very large content
- **WHEN** a file Claude edited is larger than the snapshot limit
- **THEN** its edits are still shown and no net diff is computed for it

### Requirement: Changes on demand
Hunks SHALL NOT be embedded in the session index, turn resources or live events. A page SHALL get an edit's, a turn's, a file's or the working tree's diff only by asking for it, so a conversation that nobody reviews costs no diff transfer.

#### Scenario: Conversation read without reviewing
- **WHEN** a page shows a turn with 20 edit calls and the reader does not open any review
- **THEN** no hunk is transferred; the turn shows only each edit call's added and removed line counts

### Requirement: Git runs read-only and confined
The daemon SHALL run git only inside the session's workspace repository, only with commands that do not change the repository, the index or the working tree, with a time limit and an output limit, and never with a path, base or option taken from the request other than the named bases and paths listed by its own summary.

#### Scenario: Slow repository
- **WHEN** a git command does not finish within its time limit
- **THEN** the daemon stops it and answers that the diff timed out, and other requests are not delayed by it

#### Scenario: Repository config
- **WHEN** the repository configures an external diff tool or text conversion
- **THEN** the daemon's diff does not run them

#### Scenario: Index untouched
- **WHEN** the daemon computes a working tree diff while Claude runs git commands in the same repository
- **THEN** the daemon takes no lock on the repository and writes nothing to it

### Requirement: Workspace change hint
The daemon SHALL send a page an event when the session's workspace may have changed: after a push that completes an edit or Bash call. It SHALL send at most one such event per second per session. Changes made outside the session (an editor, another terminal) SHALL be picked up when the page asks again.

#### Scenario: Claude edits while the branch review is open
- **WHEN** Claude completes an edit call while a page shows the working tree diff
- **THEN** the page receives the hint within 2 seconds and can refresh the summary

#### Scenario: Burst of calls
- **WHEN** Claude completes ten Bash calls within one second
- **THEN** the page receives at most two hints for them

### Requirement: Changes through a host proxy
The change routes SHALL be part of the daemon's data API, available to a local host process with the token as for the other data routes, and the data protocol's minor version SHALL say that the daemon serves them.

#### Scenario: herdr-mobile on an older daemon
- **WHEN** a host sees a data protocol minor version from before the change routes
- **THEN** it can tell that the review is not available without calling the routes

### Requirement: Full context on request
A client SHALL be able to ask for one file's diff with the whole file as context, wherever the daemon knows the file's content (a net or session diff with recorded content, an edit with recorded content, a working tree file). The answer SHALL use the same diff shape and the same hard size cap. Where the content is not known, the answer SHALL be the ordinary diff, marked as not expandable.

#### Scenario: Expanding around a hunk
- **WHEN** a page asks for a turn's net diff of one file with full context and the file's content was recorded
- **THEN** the answer holds the file's unchanged lines around and between the changes, with their line numbers

#### Scenario: Content not known
- **WHEN** a page asks for full context of an edit that was reconstructed from its input
- **THEN** the answer is the edit's ordinary hunks and says that more context is not available

### Requirement: Turn change summary
A turn whose edit calls changed files SHALL end with a summary: the number of files changed, the added and removed line counts of its edits, and the changed files by name. The summary SHALL be built from what the page already holds, and SHALL open the review of that turn, or of one of its files. A turn that changed no file SHALL show no summary.

#### Scenario: Turn that edited three files
- **WHEN** a turn's edit calls changed three files, adding 42 lines and removing 7
- **THEN** the turn ends with "3 files changed +42 −7" and the three paths, and no diff has been fetched

#### Scenario: Open the turn's review
- **WHEN** the reader activates the summary
- **THEN** the review opens on that turn's changes

#### Scenario: Open one file from the summary
- **WHEN** the reader activates a path in the summary
- **THEN** the review opens on that turn with that file in view

#### Scenario: Live turn
- **WHEN** the live turn completes another edit
- **THEN** its summary updates in place and the reader's scroll position is kept

#### Scenario: Turn stored before counts were recorded
- **WHEN** a turn's edit calls carry no counts
- **THEN** the summary shows the number of files and their paths without counts

### Requirement: Edit calls show their diff
An edit call that changed a file SHALL show its added and removed line counts on its row and SHALL open to the diff of that edit, fetched when it is opened. A group of calls SHALL show the total counts of its edits. The call's raw input and output SHALL stay reachable from the open call. The open call SHALL offer to open the same file in the turn's review.

#### Scenario: Counts on a closed call
- **WHEN** a turn holds an Edit call that added 12 lines and removed 3
- **THEN** its row shows +12 −3 and nothing was fetched for it

#### Scenario: Opening an edit call
- **WHEN** the reader opens that call
- **THEN** the edit's diff shows inside it, with line numbers when they are known

#### Scenario: Long edit
- **WHEN** the edit's diff is longer than the inline limit
- **THEN** the call shows the first lines, says how many more there are and offers to open the review

#### Scenario: Failed edit call
- **WHEN** an edit call failed
- **THEN** it opens to its input and output as other calls do and shows no counts

### Requirement: Review view over the conversation
The review SHALL open over the conversation without unmounting or scrolling it, and closing it (a back control, `Esc`, the browser's Back on the desktop page) SHALL return to the conversation at the position and follow state it had. Reopening the review while the page is open SHALL restore its scope, file, scroll position and expanded state.

#### Scenario: Open and return
- **WHEN** the reader opens the review from a turn in the middle of the conversation and then goes back
- **THEN** the conversation shows at the same scroll position, with follow mode as it was

#### Scenario: Reopen
- **WHEN** the reader closes the review and opens it again on the same scope
- **THEN** the same file is in view at the same place, with the same files collapsed and the same context expanded

#### Scenario: New output while reviewing
- **WHEN** Claude writes new messages while the review is open
- **THEN** the conversation underneath receives them and the review does not move

### Requirement: Review scopes
The review SHALL offer four scopes and let the reader switch between them: one turn (Claude's edits in that turn), the session (every file Claude edited, each with its change over the session), the working tree (uncommitted changes from git) and the branch (the branch's changes from git). Each scope SHALL name what it shows; the git scopes SHALL show the base they compare against. The turn scope SHALL step to the previous and next turn that changed files.

#### Scenario: Switching scope
- **WHEN** the reader switches from a turn to the working tree
- **THEN** the file list and diffs are the working tree's, and the base's label shows

#### Scenario: Stepping turns
- **WHEN** the reader is on turn 5's changes and turns 2 and 9 also changed files
- **THEN** "previous" shows turn 2's changes and "next" shows turn 9's

#### Scenario: Turn with subagent work
- **WHEN** the reviewed turn ran subagents that edited files
- **THEN** the turn scope lists each subagent's changes under that agent, after Claude's own (see `subagents`: "Per-agent changes")

#### Scenario: No repository
- **WHEN** the reader opens the working tree scope for a session whose workspace is not a git repository
- **THEN** the scope says why it is unavailable, and the turn and session scopes still work

### Requirement: Changed files list
Every scope SHALL start from a list of its changed files: path, status (added, modified, deleted, renamed, untracked), added and removed line counts, and the scope's totals. Choosing a file SHALL bring its diff into view. A file's hunks SHALL be fetched only when its diff is about to be shown.

#### Scenario: Branch with 300 files
- **WHEN** the reader opens the branch scope of a branch that changed 300 files
- **THEN** the list shows all 300 with their counts, and only the files scrolled into view have fetched their hunks

#### Scenario: Jump to a file
- **WHEN** the reader chooses a file in the list
- **THEN** that file's diff is at the top of the view and the list marks it as the current file

#### Scenario: List cut by the daemon
- **WHEN** the working tree summary holds more files than the daemon lists
- **THEN** the list says how many files there are in all and that not all are listed

### Requirement: Edited files open their diff
Every file in the edited-files panel SHALL offer its diff: in the current-turn list, the review of that turn on that file; in the all-turns list, the review of the session on that file. A file that is not Markdown SHALL open its diff when chosen. A Markdown file SHALL still open rendered, with a control to switch between the rendered file and its diff. The panel SHALL also offer the review of all changes.

#### Scenario: Diff of a source file
- **WHEN** the reader chooses a TypeScript file in the current turn's list
- **THEN** the review opens on that turn with that file's diff in view

#### Scenario: Markdown file
- **WHEN** the reader opens an edited Markdown file and switches to its diff
- **THEN** the file's diff shows, and switching back shows the rendered file

#### Scenario: File across the session
- **WHEN** the reader asks for the diff of a file edited in turns 2, 5 and 9 from the all-turns list
- **THEN** the review shows the file's change over the session and its changes in turns 2, 5 and 9, each of which can be opened

### Requirement: Diff display
A file's diff SHALL show as a unified diff: a header with the path, status and counts; each hunk with its position; each line with its old and new line number, a `+` or `−` sign and a background for added and removed lines. Line numbers and signs SHALL NOT be part of a text selection. A file SHALL be collapsible to its header.

#### Scenario: Modified file
- **WHEN** a file's diff has two hunks
- **THEN** both show under the file's header with their line ranges, removed lines above the added lines that replace them

#### Scenario: Selecting code
- **WHEN** the reader selects three added lines and copies
- **THEN** the clipboard holds the three lines' text without line numbers or signs

#### Scenario: Missing newline
- **WHEN** a diff marks a line as having no newline at the end of the file
- **THEN** a note under that line says so and has no line number

#### Scenario: Collapse a file
- **WHEN** the reader collapses a file
- **THEN** only its header shows, and it stays collapsed across live updates

### Requirement: Split view on a wide desktop
On the desktop page, when the diff area is wide enough for two columns of code, the reader SHALL be able to switch between the unified view and a split view with the old file on the left and the new file on the right, changed lines aligned. The choice SHALL be remembered. On a narrow window and in the phone layout the diff SHALL be unified.

#### Scenario: Switch to split
- **WHEN** the reader switches to the split view on a wide window
- **THEN** removed lines show on the left and their replacements on the right, in the same rows, and the place in the diff is kept

#### Scenario: Window made narrow
- **WHEN** the window becomes too narrow for two columns while the split view is on
- **THEN** the diff shows unified, and returns to split when the window is wide again

#### Scenario: Selecting in the split view
- **WHEN** the reader drags a selection down the right column
- **THEN** only the new file's lines are selected

### Requirement: Syntax and word highlighting
Diff lines SHALL be syntax highlighted by the file's language with the page's code colors, and where a removed line was replaced by a similar added line, the changed words SHALL be marked inside both. Highlighting SHALL NOT delay showing the diff, block scrolling or input, or change the layout when it arrives. Very long lines and very large diffs SHALL show without it.

#### Scenario: One word changed
- **WHEN** a line was replaced by a line that differs in one identifier
- **THEN** that identifier is marked in the removed line and in the added line

#### Scenario: Rewritten line
- **WHEN** a removed line and the added line after it have little in common
- **THEN** both show as whole removed and added lines with no word marks

#### Scenario: Diff shown before highlighting
- **WHEN** a 2,000-line diff is opened
- **THEN** its text shows first, highlighting follows without moving any line, and scrolling has no frame longer than 50 ms caused by it

#### Scenario: Minified line
- **WHEN** a changed line is thousands of characters long
- **THEN** it shows as plain text with no word marks

### Requirement: Net change and individual edits
For a file that Claude edited more than once in the reviewed turn or session, the review SHALL show its net change when the daemon knows it, and SHALL let the reader switch to the individual edits in order, each labelled with its tool and counts and linked to its call in the conversation. When the net change is not known, the edits SHALL show in order with the reason.

#### Scenario: Three edits, net known
- **WHEN** a file was edited three times in the turn and its net diff is known
- **THEN** the net diff shows, and "3 edits" switches to the three edits in order

#### Scenario: Net not known
- **WHEN** the daemon gives no net diff for a file because its content was too large
- **THEN** the file's edits show in order under a line that says the net change is not available and why

#### Scenario: Back to the call
- **WHEN** the reader chooses "show in conversation" on an edit
- **THEN** the review closes and the conversation shows that call, open, in its turn

#### Scenario: Edit left out of the answer
- **WHEN** the daemon left an edit's hunks out of a large turn's answer
- **THEN** the edit shows its counts and a control that loads it

### Requirement: Expanding context
Unchanged lines between and around hunks SHALL be collapsed into a row that says how many lines it hides. Where the daemon can serve more context, the row SHALL expand some lines at a time or all of them, without moving the line the reader is on. Where it cannot, the row SHALL only separate the hunks.

#### Scenario: Expand between two hunks
- **WHEN** the reader expands the 120 unchanged lines between two hunks
- **THEN** unchanged lines appear with their line numbers, next to the hunk they were expanded from, and the rest stays collapsed with its new count

#### Scenario: Expand all
- **WHEN** the reader chooses to show all unchanged lines of a gap
- **THEN** the two hunks join into one run of lines

#### Scenario: Not located edit
- **WHEN** an edit's position in its file is not known
- **THEN** no expand control shows for it

### Requirement: Truncated and large diffs
When the daemon cut a file's diff, the review SHALL say how many lines are shown of how many and offer to load the full diff. The page SHALL render a long diff in parts on request rather than at once, and SHALL start very large, deleted and generated files (such as lock files) collapsed with their counts. A diff beyond the daemon's hard cap SHALL say that it cannot be shown in full.

#### Scenario: Show full
- **WHEN** a file's diff shows 3,000 of 40,000 lines and the reader chooses "show full"
- **THEN** the rest loads and shows further lines on request, and the place in the diff is kept

#### Scenario: Lock file
- **WHEN** the working tree diff includes a lock file with 8,000 changed lines
- **THEN** it is listed with its counts and collapsed, and its hunks are fetched only when the reader opens it

#### Scenario: Beyond the hard cap
- **WHEN** a diff is longer than the daemon serves even in full
- **THEN** the review shows what it has and says the rest is too large to show

### Requirement: Markers for uncertain and unusual changes
The review and the inline diff SHALL mark, in words and not by color alone: an edit whose position is not known (no line numbers), a file also changed outside Claude's edits, a write whose previous content is unknown, an edit the person modified before accepting, a replace-all edit, and a notebook cell edit with its cell. Each marker SHALL explain itself on hover, focus or tap.

#### Scenario: Not located edit
- **WHEN** an edit was reconstructed from its input
- **THEN** its lines show without line numbers under "position in file not known"

#### Scenario: Changed outside Claude's edits
- **WHEN** a file's net diff includes a change made between Claude's edits
- **THEN** the file's header says it was also changed outside Claude's edits

#### Scenario: Previous content unknown
- **WHEN** a Write replaced a file whose earlier content was not recorded
- **THEN** the file shows its new content as added with a note that the previous content is unknown

#### Scenario: Notebook cell
- **WHEN** a NotebookEdit call replaced a cell
- **THEN** its diff is labelled with the cell and its line numbers count from the cell's first line

### Requirement: Files without a text diff
A binary file SHALL show its status and "binary file" instead of hunks. A renamed file SHALL show its old and new path, and its hunks only when its content also changed. A deleted file SHALL show as deleted with its removed lines available on request. An untracked file SHALL show as new. A file too large for the daemon to read SHALL say so.

#### Scenario: Binary file
- **WHEN** the working tree diff lists a changed image
- **THEN** the file shows as binary with no hunks and no "show full"

#### Scenario: Pure rename
- **WHEN** a file was renamed without other changes
- **THEN** it shows "old path → new path", marked renamed, with no hunks

#### Scenario: Deleted file
- **WHEN** a file was deleted
- **THEN** it is marked deleted and collapsed, and opening it shows its lines as removed

#### Scenario: Large untracked file
- **WHEN** an untracked file is larger than the daemon reads
- **THEN** it is listed as new without counts and says it is too large to show

### Requirement: Review keyboard navigation
On the desktop page `c` SHALL open the review from the conversation. While the review is open it SHALL own the keys: `Esc` closes it, `l`/`→` and `h`/`←` go to the next and previous file, `]`/`[` to the next and previous hunk across files, and `j` `k` `d` `u` `Space` `g` `G` scroll it. Keys SHALL yield to text fields and modifier keys.

#### Scenario: Next hunk across files
- **WHEN** the reader presses `]` on the last hunk of a file
- **THEN** the first hunk of the next file is placed under the file's header, fetching and opening that file if needed

#### Scenario: Conversation keys are off
- **WHEN** the review is open and the reader presses `l`
- **THEN** the next file shows and the conversation's turn does not change

#### Scenario: Close with Esc
- **WHEN** the reader presses `Esc` in the review
- **THEN** the review closes and focus returns to the control that opened it

#### Scenario: c from the conversation
- **WHEN** the reader presses `c` in the conversation with no review open
- **THEN** the review opens on the scope it last showed, or on the working tree the first time

### Requirement: Review keyboard toggles
While the review is open on the desktop page, `s` SHALL switch between unified and split, `x` SHALL collapse or open the current file and `e` all files, `v` SHALL mark the current file viewed, `t` SHALL toggle the file list, `b` SHALL switch between working tree and branch, `r` SHALL refresh a git scope, and `w` SHALL cycle the content width as in the conversation.

#### Scenario: Collapse the current file
- **WHEN** the reader presses `x` with a file's diff under the top of the view
- **THEN** that file collapses to its header and the next file follows it

#### Scenario: r in a git scope
- **WHEN** the reader presses `r` with the working tree scope open
- **THEN** the summary is fetched again and the page is not reloaded

#### Scenario: s on a narrow window
- **WHEN** the reader presses `s` on a window too narrow for the split view
- **THEN** the diff stays unified and the choice is remembered for a wider window

### Requirement: Live updates keep the reader's place
While a turn runs, an open review SHALL follow it: the live turn's and the session's changes after each completed edit, the git scopes after each workspace change hint. An update SHALL change only the files whose diff changed, SHALL keep the line the reader is on at the same place on the screen, and SHALL keep collapsed files, expanded context, loaded full diffs and the chosen view. The review SHALL say that it updated without taking focus.

#### Scenario: Edit above the reader
- **WHEN** the reader is in the fourth file of the working tree diff and Claude's edit adds 30 lines to the first file
- **THEN** the first file's counts and diff update and the line the reader was on has not moved on the screen

#### Scenario: File being read changes
- **WHEN** Claude edits the file whose diff the reader is scrolled into
- **THEN** that file's diff updates, and the line at the top of the screen is still there if the new diff holds it

#### Scenario: New file
- **WHEN** Claude creates a file while the turn's review is open
- **THEN** the file is added to the list and the diffs, and nothing else moves

#### Scenario: Reconnect
- **WHEN** the page's event stream reconnects while a git scope is open
- **THEN** the summary is fetched again and changed files update

### Requirement: Refreshing the working tree
The git scopes SHALL show when their summary was fetched and offer a refresh, and SHALL refresh by themselves when the reader returns to the page. While a summary is loading the previous one SHALL stay on screen. A git failure or timeout SHALL show its reason with a retry, and SHALL NOT affect the other scopes.

#### Scenario: Edit made in an editor
- **WHEN** the reader changes a file in their editor, returns to the page with the working tree scope open
- **THEN** the summary refreshes and the file shows its new diff

#### Scenario: Timeout
- **WHEN** the daemon answers that the git diff timed out
- **THEN** the scope shows that with a retry control, and the turn scope still opens

### Requirement: Review on the phone
In the phone layout the review SHALL fill the screen under the header, as a list of the scope's changed files that opens one file at a time. Diffs SHALL be unified, with long lines wrapped by default and a control to scroll them sideways instead. The review SHALL be reachable from the turn summary, an open edit call, the edited-files sheet and the header's menu. The composer SHALL be hidden while the review shows; a pending ask's banner SHALL stay.

#### Scenario: 375-pixel screen
- **WHEN** a file's diff shows in the phone layout on a 375×812 screen
- **THEN** the page does not scroll sideways, both line numbers and the code are readable, and every control is at least 40 pixels high

#### Scenario: From list to file and back
- **WHEN** the reader taps a file in the list, reads it and goes back
- **THEN** the list shows at the scroll position it had, and going back again shows the conversation where it was

#### Scenario: From the edited-files sheet
- **WHEN** the reader opens the files sheet and taps a file's diff control
- **THEN** the sheet closes and the review shows that file's diff

#### Scenario: Ask while reviewing
- **WHEN** Claude asks a question while the reader is in the review
- **THEN** the ask banner shows over the review and opens the ask's form

### Requirement: Phone gestures in the review
In the phone layout, a horizontal swipe on a file's diff SHALL go to the next or previous file of the scope, and a bar SHALL show the file's position in the list with previous, next, previous-hunk and next-hunk buttons. A swipe that starts in a diff scrolled sideways SHALL scroll the diff. A swipe in the review SHALL NOT change the conversation's turn.

#### Scenario: Swipe to the next file
- **WHEN** the reader swipes left on the second file of five
- **THEN** the third file's diff shows from its top and the bar says 3 of 5

#### Scenario: Swipe on unwrapped lines
- **WHEN** line wrapping is off and the reader swipes sideways on the code
- **THEN** the code scrolls and the file does not change

#### Scenario: Last file
- **WHEN** the reader swipes left on the last file
- **THEN** the file stays and the "next" button is disabled

### Requirement: Copying from a diff
Each file header SHALL copy the file's path (relative to the workspace), and each hunk SHALL copy its new text (context and added lines, without signs) or the hunk as a patch. A copy SHALL be confirmed in place. In the phone layout these SHALL be reachable by touch without a long press.

#### Scenario: Copy a path
- **WHEN** the reader activates "copy path" on a file's header
- **THEN** the path relative to the workspace is on the clipboard and the control confirms it

#### Scenario: Copy a hunk as a patch
- **WHEN** the reader copies a hunk as a patch
- **THEN** the clipboard holds the hunk's header line and its lines with their signs

#### Scenario: Copy on the phone
- **WHEN** the reader taps a hunk's menu in the phone layout
- **THEN** the copy actions show as buttons

### Requirement: Marking files viewed
The reader SHALL be able to mark a file as viewed, which collapses it, and the list SHALL show how many files are viewed. The marks SHALL be kept while the page session lasts. A file whose diff changes after it was marked SHALL lose its mark.

#### Scenario: Mark and progress
- **WHEN** the reader marks two of five files viewed
- **THEN** both collapse and the list says 2 of 5 viewed

#### Scenario: Viewed file changes
- **WHEN** Claude edits a file the reader had marked viewed
- **THEN** the file is no longer marked and shows its new diff

### Requirement: Review appearance
The review SHALL follow the page's theme in light and dark and the configured custom stylesheet, with added, removed and word-marked text at a contrast of at least 4.5:1 against their backgrounds in both. With reduced motion asked for by the system, moving between files, hunks and views SHALL NOT animate.

#### Scenario: Theme toggle while reviewing
- **WHEN** the reader toggles light and dark with a diff open
- **THEN** the diff's backgrounds, word marks and syntax colors change with it and the place is kept

#### Scenario: Reduced motion
- **WHEN** the system asks for reduced motion and the reader goes to the next file on the phone
- **THEN** the next file shows without a slide

### Requirement: Review accessibility
The review SHALL be operable by keyboard alone, with visible focus. Its parts SHALL be named for assistive technology: the file list as navigation, each file as a region named by its path and status, each line as added, removed or unchanged in text, each control by what it does. Opening the review SHALL move focus into it; closing SHALL return focus to where it was.

#### Scenario: Screen reader on a removed line
- **WHEN** a screen reader reads a removed line
- **THEN** it says that the line was removed, its old line number and its text

#### Scenario: Tab through a file header
- **WHEN** the reader tabs through a file's header
- **THEN** focus visits collapse, copy path, viewed and the view switch in order, each with a name

#### Scenario: Counts without color
- **WHEN** the page is shown without color
- **THEN** added and removed counts and lines are still told apart by their signs

### Requirement: Review needs a daemon that serves changes
The page and the embedded viewer SHALL show the review's entry points only when the daemon's data protocol says it serves changes. With an older daemon the conversation SHALL work as before, with no summary, counts or review controls. When the routes are refused on the way (a host that does not forward them), the review SHALL say that it is unavailable there.

#### Scenario: Older daemon
- **WHEN** the embedded viewer shows a session from a daemon with an older protocol minor version
- **THEN** no review control shows and tool calls open as they did

#### Scenario: Host does not forward the routes
- **WHEN** a change request is answered "not found" by the host for every scope
- **THEN** the review says it is not available through this app version and the conversation is unaffected

### Requirement: Review in the embedded viewer
The embedded viewer SHALL contain the whole review: its styles apply only inside the mount element, its data comes only through the host's transport, it adds no entry to the host's history, and unmounting leaves no listener, class or style of it behind.

#### Scenario: Host page styles
- **WHEN** the review is open in the embed inside a host page with its own table and button styles
- **THEN** the host's elements outside the mount element look as before

#### Scenario: Unmount while reviewing
- **WHEN** the host unmounts the conversation while the review is open
- **THEN** the mount element is empty with no review class left, and mounting again starts in the conversation
