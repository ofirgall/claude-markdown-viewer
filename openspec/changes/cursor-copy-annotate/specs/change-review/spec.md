# Spec Delta

## MODIFIED Requirements

### Requirement: Review keyboard navigation
On the desktop page `c` SHALL open the review from the conversation. While the review is open it SHALL own the keys: `Esc` closes it, `l`/`→` and `h`/`←` go to the next and previous file, `]`/`[` to the next and previous hunk across files, and `j` `k` `d` `u` `Space` `g` `G` scroll it. Keys SHALL yield to text fields and modifier keys, and to cursor mode, labels and a note field, which own the keys while they show.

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

#### Scenario: Esc in cursor mode
- **WHEN** the reader presses `Esc` in cursor mode in the review
- **THEN** cursor mode ends and the review stays open

### Requirement: Review keyboard toggles
While the review is open on the desktop page, `s` SHALL switch between unified and split, `x` SHALL collapse or open the current file and `e` all files, `m` SHALL mark the current file viewed, `t` SHALL toggle the file list, `b` SHALL switch between working tree and branch, `r` SHALL refresh a git scope, and `w` SHALL cycle the content width as in the conversation.

#### Scenario: Collapse the current file
- **WHEN** the reader presses `x` with a file's diff under the top of the view
- **THEN** that file collapses to its header and the next file follows it

#### Scenario: r in a git scope
- **WHEN** the reader presses `r` with the working tree scope open
- **THEN** the summary is fetched again and the page is not reloaded

#### Scenario: s on a narrow window
- **WHEN** the reader presses `s` on a window too narrow for the split view
- **THEN** the diff stays unified and the choice is remembered for a wider window

#### Scenario: Mark viewed
- **WHEN** the reader presses `m` in the review
- **THEN** the current file is marked viewed and collapses

#### Scenario: v starts the cursor
- **WHEN** the reader presses `v` in the review
- **THEN** cursor mode starts and no file is marked
