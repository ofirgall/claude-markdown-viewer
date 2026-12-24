# Spec Delta

## Purpose

Lets a reader move through the page's text and select it with vim's reading keys, so that taking or commenting on a passage needs no mouse.

## ADDED Requirements

### Requirement: Entering and leaving cursor mode
On the desktop layout `v` SHALL turn cursor mode on in the conversation, the review, the open file and the agent view. A block cursor SHALL show on the first line of text in view, or where the cursor was if that is still in view. `Esc` SHALL first drop a selection, then leave cursor mode, before it does anything else in that view.

#### Scenario: Enter
- **WHEN** the reader presses `v` on the page
- **THEN** a block cursor shows on text in view, a mode indicator says so, and the page does not scroll

#### Scenario: Esc steps out
- **WHEN** the reader presses `Esc` with a selection in the open file
- **THEN** the selection goes, a second `Esc` leaves cursor mode, and a third closes the file

#### Scenario: From a mouse selection
- **WHEN** text is selected with the mouse and the reader presses `v`
- **THEN** cursor mode starts with that text selected

#### Scenario: Following
- **WHEN** cursor mode starts while the page follows the newest turn
- **THEN** follow mode turns off, and leaving cursor mode does not turn it on

### Requirement: Mode indicator
While cursor mode is on, the page SHALL show the mode (cursor, visual or visual line) and the keys typed of an unfinished command. Mode changes SHALL be announced to screen readers.

#### Scenario: Unfinished command
- **WHEN** the reader types `2y`
- **THEN** the indicator shows `2y` until the command completes or `Esc` drops it

### Requirement: Motions
Cursor mode SHALL support `h` `j` `k` `l` and the arrows, `w` `b` `e` `ge` `W` `B` `E`, `0` `^` `$`, `f` `F` `t` `T` with `;` and `,`, `%`, `{` `}`, `H` `M` `L`, `gg` and `G`. A count SHALL repeat a motion. The page SHALL scroll to keep the cursor in view.

#### Scenario: Count
- **WHEN** the reader presses `3w`
- **THEN** the cursor is on the start of the third word ahead, as in vim

#### Scenario: Find on a line
- **WHEN** the reader presses `f(` and then `;`
- **THEN** the cursor goes to the next `(` on the line and then to the one after

#### Scenario: Motion with no target
- **WHEN** the reader presses `fz` on a line with no `z` ahead
- **THEN** the cursor stays and the command ends

### Requirement: Lines
`j` `k` `0` `^` `$` `H` `M` and `L` SHALL work on lines as they show on screen, so a wrapped paragraph is moved through row by row. `V` and `yy` SHALL take a whole text line: a source line in code and diffs, and the whole paragraph, heading, list item or table row in prose.

#### Scenario: Down in a wrapped paragraph
- **WHEN** the cursor is on the first row of a paragraph that wraps to four rows and the reader presses `j`
- **THEN** the cursor is on the second row of that paragraph

#### Scenario: Yank a line of code
- **WHEN** the reader presses `yy` on a line in a code block
- **THEN** that source line is on the clipboard, also when it wraps on screen

#### Scenario: Yank a paragraph line
- **WHEN** the reader presses `yy` in a wrapped paragraph
- **THEN** the whole paragraph is on the clipboard

### Requirement: Scrolling in cursor mode
`Ctrl+D` and `Ctrl+U` SHALL move the cursor and the view by half a screen, and `Ctrl+F` and `Ctrl+B` by a screen. `]` and `[` SHALL move the cursor to the next and previous code block, and in the review to the next and previous hunk.

#### Scenario: Half a screen
- **WHEN** the reader presses `Ctrl+D`
- **THEN** the view moves down half a screen, the cursor stays in view, and the browser's own action for the key does not happen

### Requirement: Moving across turns
In the conversation, motions SHALL cross into neighbouring turns, including turns that are not rendered yet. `gg` SHALL go to the first turn's text and `G` to the end of the newest turn.

#### Scenario: Past the rendered turns
- **WHEN** the reader presses `gg` at the end of a 300-turn conversation
- **THEN** the cursor is on the first turn's prompt once it has rendered

#### Scenario: Interrupted
- **WHEN** the reader presses another key while the page is still going to a far turn
- **THEN** the first motion is dropped and the new key acts

### Requirement: What the cursor reaches
The cursor SHALL reach the text a reader can see: prompts, replies, code, tool call lines, open tool input and output, and a diff's code. It SHALL skip buttons, badges, line numbers, diff signs, diagrams and text hidden in closed or collapsed parts.

#### Scenario: Closed tool call
- **WHEN** the reader moves down over a closed tool call
- **THEN** the cursor lands on its one line and then on the text after it

#### Scenario: Diff code
- **WHEN** the reader moves along a row of a diff
- **THEN** the cursor stays in the code and never enters the line numbers or the sign

#### Scenario: Split diff
- **WHEN** the reader moves down in one side of a split diff
- **THEN** the cursor stays on that side

### Requirement: Selecting
`v` SHALL start a selection by character and `V` by text line. Motions, text objects and search SHALL extend it, `o` SHALL swap its ends, `v` and `V` SHALL switch its kind or end it, and `gv` SHALL bring back the last one. The browser's own copy SHALL copy the same text as `y`.

#### Scenario: Select by line
- **WHEN** the reader presses `V` and then `j` twice in a code block
- **THEN** three whole source lines are selected

#### Scenario: Swap ends
- **WHEN** the reader presses `o` and then `b` with a selection
- **THEN** the selection grows or shrinks at its other end

### Requirement: Long selections
A selection in the conversation SHALL span at most 30 turns. At that limit it SHALL stop growing and say so.

#### Scenario: Limit
- **WHEN** the reader selects from turn 1 and presses `G` in a 200-turn conversation
- **THEN** the selection ends at turn 30 and a note says that is the most a selection holds

### Requirement: Text objects
With a selection or after `y`, `i` and `a` SHALL take text objects: `w` `W` word, `s` sentence, `p` paragraph, quotes `"` `'` and backtick, and brackets `(` `[` `{` `<` with their closing keys and `b` and `B`. `i` SHALL leave the delimiters out and `a` SHALL include them, as in vim.

#### Scenario: Yank inside quotes
- **WHEN** the cursor is in `"src/app.ts"` and the reader presses `yi"`
- **THEN** `src/app.ts` is on the clipboard

#### Scenario: Around brackets over lines
- **WHEN** the reader presses `va{` inside a function body in a code block
- **THEN** the selection runs from its `{` to the matching `}`

#### Scenario: No such object
- **WHEN** the reader presses `yi(` with no brackets around the cursor
- **THEN** nothing is copied and the command ends

### Requirement: Yank
`y` with a selection SHALL copy it, return to the cursor and briefly highlight what was copied. Without one, `y` followed by a motion, a text object or `y` SHALL copy that text. The copied text SHALL be what the cursor can reach: code without line numbers, signs or badges.

#### Scenario: Yank a selection
- **WHEN** the reader selects two words and presses `y`
- **THEN** they are on the clipboard, the page confirms it, and the selection is gone

#### Scenario: Yank over diff rows
- **WHEN** the reader selects three rows of a diff by line and presses `y`
- **THEN** the clipboard holds the three code lines only

#### Scenario: Clipboard refused
- **WHEN** the browser does not allow the copy
- **THEN** the page says that it could not copy and the selection stays

### Requirement: Search in cursor mode
In the conversation, `/` SHALL open the page's search. `Enter` in its field SHALL give the keys back to the page with the cursor on the match, and `n` and `N` SHALL go to the next and previous match. With a selection they SHALL extend it.

#### Scenario: Search and step
- **WHEN** the reader types `/`, a word, `Enter` and then `n`
- **THEN** the cursor is on the second match and the search bar still shows the count

#### Scenario: Views without search
- **WHEN** the reader presses `/` in cursor mode in the review
- **THEN** nothing happens

### Requirement: Acting on what is under the cursor
In cursor mode without a selection `Enter` SHALL do what a click on the text under the cursor does: open a link, open or close a tool call, show the rest of a long prompt, or open a note. `i` SHALL focus the composer, and `Esc` there SHALL return to the cursor where it was.

#### Scenario: Open a tool call
- **WHEN** the cursor is on a closed tool call's line and the reader presses `Enter`
- **THEN** the call opens and the cursor stays on its line

#### Scenario: Composer and back
- **WHEN** the reader presses `i`, writes, and presses `Esc`
- **THEN** cursor mode is still on with the cursor where it was

### Requirement: Mouse in cursor mode
In cursor mode a click on text SHALL move the cursor there and a drag SHALL select, with the keys then acting on that selection.

#### Scenario: Drag then extend
- **WHEN** the reader drags over a word and presses `e`
- **THEN** the selection grows to the end of the next word

### Requirement: The cursor survives live updates
When the text around the cursor or a selection changes while Claude writes, they SHALL stay on the same text. When that text is gone, the cursor SHALL move to the nearest text and a selection SHALL end.

#### Scenario: Reply grows
- **WHEN** the cursor is in the newest reply and more text arrives after it
- **THEN** the cursor stays on the same character and the view does not jump
