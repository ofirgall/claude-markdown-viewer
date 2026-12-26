# Spec Delta

## Purpose

Writing the next prompt with real vim editing: a headless nvim with the person's own config edits the text, and the conversation page draws it and keeps its own completion, sending and draft sync.

## ADDED Requirements

### Requirement: Vim mode is a setting
Vim mode SHALL be off by default and turned on by a setting. When on, it SHALL apply to the composer of the daemon's own page in the desktop layout. The phone layout and conversations mounted by a host SHALL keep the plain text box.

#### Scenario: Default
- **WHEN** the setting was never changed
- **THEN** the composer is the plain text box and no nvim is started

#### Scenario: Phone layout
- **WHEN** vim mode is on and the page is open in the phone layout
- **THEN** the composer is the plain text box

### Requirement: The person's own nvim
Vim mode SHALL run the nvim command given in the settings, `nvim` by default, with the person's config. The command SHALL come only from the settings, never from a page, and SHALL be run without a shell. The config SHALL be able to tell that it runs in the composer.

#### Scenario: Own mapping
- **WHEN** the person's config maps `jk` to `<Esc>` in insert mode and they type `jk`
- **THEN** the composer is in normal mode and the text holds no `jk`

#### Scenario: Another launcher
- **WHEN** the setting names a launcher with arguments and environment values
- **THEN** that launcher is started with them, and characters special to a shell have no effect

### Requirement: Editing is nvim's
In vim mode every edit and motion in the prompt SHALL have the result nvim gives, in normal, insert, replace, operator-pending and all three visual modes. This SHALL include counts, registers, macros, `.`, undo and redo, marks, search and `:` commands.

#### Scenario: Repeat
- **WHEN** the person types `ciwnew<Esc>`, moves to another word and presses `.`
- **THEN** that word becomes `new`

#### Scenario: Blockwise insert
- **WHEN** the person selects a column over three lines with `Ctrl+V`, presses `I`, types `- ` and presses `Esc`
- **THEN** all three lines start that column with `- `

#### Scenario: Macro over a wrapped line
- **WHEN** a macro holding `gj` is played on a line that wraps
- **THEN** the cursor moves by rows as drawn

### Requirement: Rows on screen are nvim's rows
The prompt SHALL be drawn with the rows nvim wraps it into, for the composer's current width, so that motions by screen row act on the rows the person sees. The composer SHALL grow with its rows up to a third of the window, then scroll.

#### Scenario: Down a wrapped paragraph
- **WHEN** a one-line paragraph covers four rows and the person presses `gj`
- **THEN** the cursor moves one row down, inside the same line

#### Scenario: Window resized
- **WHEN** the window becomes narrower
- **THEN** the text is wrapped again, and the cursor stays on its character

### Requirement: Cursor and selections are drawn
The page SHALL draw the cursor as a block in normal and visual mode, a bar in insert mode and an underline in replace and operator-pending mode. It SHALL draw characterwise, linewise and blockwise selections, and search matches with the current one apart. They SHALL be legible in the light and the dark theme.

#### Scenario: Ragged block
- **WHEN** a blockwise selection extended with `$` covers lines of different lengths
- **THEN** each line is marked to its own end

#### Scenario: Wide characters
- **WHEN** the cursor is on an emoji or a CJK character
- **THEN** the block covers that whole character

### Requirement: Mode row
While the composer has focus in vim mode, one row SHALL name the mode, and show pending keys, the register of a macro being recorded, the `:`, `/` and `?` line with its cursor and completion, and nvim's messages. Longer output SHALL be readable in full and scrollable. The row's changes SHALL NOT move the prompt's text.

#### Scenario: Command line
- **WHEN** the person types `:s/foo`
- **THEN** the row shows `:s/foo` with the cursor at its end, and matches are marked as nvim previews them

#### Scenario: Error
- **WHEN** the person runs a command that does not exist
- **THEN** the row shows nvim's error message in the error colour

### Requirement: Floating windows
A window that nvim or a plugin floats while the prompt is edited SHALL be drawn over the composer at the place it asks for, inside the page, with its own text and colours. It SHALL go away when nvim closes it. A window that takes the cursor SHALL show it.

#### Scenario: Key hints
- **WHEN** the person's config shows a key-hint window after the leader key
- **THEN** the window shows over the composer, and closes when the mapping completes or is dropped

#### Scenario: Close to an edge
- **WHEN** a floating window would reach outside the page
- **THEN** it is moved or made scrollable so all of it can be read

### Requirement: Completion is the page's
In insert and replace mode the page's command, file, word and skill lists SHALL open, take keys and close as in the plain text box. Completion menus of nvim for the prompt's text SHALL be off. Choosing a row SHALL be part of the running insert, for undo and `.`. No list SHALL be open in other modes.

#### Scenario: A file mention
- **WHEN** the person types `see @comp` in insert mode and chooses `src/Composer.tsx`
- **THEN** the text is `see @src/Composer.tsx `, the mode is still insert, and one `u` after `Esc` removes the whole insert

#### Scenario: Esc with a list open
- **WHEN** a list is open and the person presses `Esc` twice
- **THEN** the first press closes the list and the second goes to normal mode

#### Scenario: Enter goes to what is shown
- **WHEN** no list is open and the person presses `Enter` in insert mode
- **THEN** a new line is inserted

### Requirement: Esc leaves from normal mode
In vim mode `Esc` SHALL first act as nvim's own. It SHALL save the draft and leave the composer only in normal mode with no pending count, register, operator or command, no macro being recorded, and the prompt as nvim's current window. A mapping of `Esc` by the person SHALL still run.

#### Scenario: From insert mode
- **WHEN** the person presses `Esc` in insert mode, then `Esc` again
- **THEN** the first press goes to normal mode, and the second saves the draft and gives the keys back to the page

#### Scenario: Pending command
- **WHEN** the person types `2d` and presses `Esc`
- **THEN** the command is dropped and the composer keeps the focus

#### Scenario: Search highlight cleared by a mapping
- **WHEN** the config maps normal mode `Esc` to clear the search highlight, and the person presses it with nothing pending
- **THEN** the highlight clears and the composer is left

### Requirement: Write and quit commands
`:w` SHALL save the draft and stay. `:q`, `:q!`, `:wq`, `:x`, `ZZ` and `ZQ` SHALL save the draft and leave the composer. None of them SHALL send the prompt or drop its text. They SHALL NOT write a file.

#### Scenario: Habitual wq
- **WHEN** the person types a prompt, then `Esc` and `:wq` and Enter
- **THEN** the draft holds the text, the page has the keys, and nothing was sent to the agent

#### Scenario: Back again
- **WHEN** the person left with `:q` and presses `i` on the page
- **THEN** the same text is there, with its undo history and registers

### Requirement: Entering the composer
Focusing the composer with its page key SHALL start insert mode, with the cursor where it last was, or at the end of the text the first time. Keys typed before nvim is ready SHALL be applied in order once it is. A return of the window's focus SHALL keep the mode.

#### Scenario: First focus
- **WHEN** the person presses `i` on the page and types `hello` at once
- **THEN** the text is `hello`, whether or not nvim was already running

#### Scenario: Window switch
- **WHEN** the person switches to another window from normal mode and comes back
- **THEN** the composer is in normal mode

### Requirement: Page keys in vim mode
Send, steer, stop and the paste, copy, cut, select-all and undo keys of the Command key SHALL keep their page meaning in every mode. Send and steer SHALL carry every key typed before them. All other keys the browser hands to the page SHALL go to nvim, `Ctrl` combinations included.

#### Scenario: Send right after typing
- **WHEN** the person types quickly and presses `Cmd+Enter` at once
- **THEN** the prompt sent holds the last character typed

#### Scenario: Control keys
- **WHEN** the person presses `Ctrl+R` in normal mode on macOS
- **THEN** nvim redoes, and the page does not reload

#### Scenario: Copy a selection
- **WHEN** text is selected in visual mode and the person presses `Cmd+C`
- **THEN** the system clipboard holds that text

### Requirement: Text the browser composes
Input method composition, dead keys, dictation and the emoji picker SHALL insert their final text once in insert mode. The text being composed SHALL show at the cursor. Alt with a key SHALL run the person's Alt mapping when there is one for that mode, and otherwise type the character of the keyboard layout.

#### Scenario: Dead key
- **WHEN** the person types a dead acute accent and then `e` in insert mode
- **THEN** the text gets one `é`

#### Scenario: Japanese
- **WHEN** the person composes and commits a Japanese word
- **THEN** the word is inserted once, and none of the keys used to compose it reach nvim

### Requirement: Paste and attachments
Pasted text SHALL be inserted as it is, without mappings or automatic indentation, as one undo step. Pasted or dropped files and images SHALL become attachments as in the plain text box, in every mode.

#### Scenario: Paste code
- **WHEN** the person pastes twenty indented lines in insert mode
- **THEN** the lines keep their indentation, and one undo removes the paste

#### Scenario: Paste a screenshot in normal mode
- **WHEN** the clipboard holds an image and the person presses the paste key in normal mode
- **THEN** an attachment chip shows and the text is unchanged

### Requirement: Mouse in vim mode
A click in the prompt SHALL move nvim's cursor to that character and keep insert or normal mode. A drag SHALL select in visual mode, a double click a word. The wheel SHALL scroll a prompt longer than the composer.

#### Scenario: Click in insert mode
- **WHEN** the person clicks a word on another row in insert mode and types
- **THEN** the characters go in at the clicked place

### Requirement: Draft sync in vim mode
Vim mode SHALL sync the draft at the same moments as the plain text box, with the same conflict handling. A draft taken from elsewhere SHALL replace the text as one undo step. nvim SHALL NOT itself be a client of the shared draft. A save SHALL carry every key typed before it, also when the page is closing.

#### Scenario: Edited elsewhere
- **WHEN** the draft changed elsewhere and the person focuses the composer
- **THEN** the new text shows, and `u` in normal mode brings back the text before it

#### Scenario: Tab closed while typing
- **WHEN** the person closes the tab right after typing a word
- **THEN** the draft holds that word

### Requirement: Typing feels immediate
On the machine the daemon runs on, with nvim's default config, at least 95% of keys SHALL show their result within 16 ms of the key press. Keys typed faster than they are answered SHALL be applied in order, with none lost or doubled.

#### Scenario: Fast typing
- **WHEN** 200 characters arrive at 5 ms intervals
- **THEN** the text holds exactly those characters in order

### Requirement: The prompt survives nvim
When nvim cannot start, exits or stops answering, the composer SHALL become the plain text box holding the last known text and any keys not yet applied as text where they were typed in insert mode. It SHALL say why in one line and offer to try again.

#### Scenario: nvim not installed
- **WHEN** vim mode is on and the command is not found
- **THEN** the plain text box works, with a note that names the command

#### Scenario: Killed while writing
- **WHEN** nvim is killed while the person writes in insert mode
- **THEN** the text stays, the person can go on typing and sending, and a retry returns to vim mode with that text

#### Scenario: Config error
- **WHEN** the person's config raises an error at start
- **THEN** the message can be read on the page, and editing works as far as nvim allows

### Requirement: One nvim per open composer
Each page SHALL have its own nvim, started when its composer is first focused and kept while the page is open, except after 30 minutes without focus. It SHALL end when the page or the session ends and when the daemon exits. No nvim SHALL outlive the daemon. The number running at once SHALL be bounded.

#### Scenario: Two tabs
- **WHEN** the same session is open in two tabs and one is in visual mode
- **THEN** the other tab's mode and cursor are unaffected

#### Scenario: Page closed
- **WHEN** the page is closed
- **THEN** its nvim process ends within a minute

### Requirement: Only the daemon's own page reaches nvim
Because nvim can run commands on the machine, its routes SHALL exist only while vim mode is on, and SHALL accept only a request with the page's cookie, the page's request header and a matching Origin. A request with the header token used by proxies SHALL be refused. Keys and prompt text SHALL NOT be logged.

#### Scenario: Through a proxy
- **WHEN** a request to an nvim route carries the token in the Authorization header
- **THEN** the daemon refuses it and starts nothing

#### Scenario: Vim mode off
- **WHEN** vim mode is off and a page asks for an nvim
- **THEN** the daemon refuses and starts nothing

#### Scenario: Another tab's nvim
- **WHEN** a request names an nvim that belongs to another session
- **THEN** the daemon answers that it does not exist

### Requirement: Vim mode is accessible
The field SHALL stay a labelled text field whose value, caret and selection follow nvim, so assistive technology reads the prompt. A mode change and nvim's errors SHALL be announced politely. When reduced motion is preferred, the cursor SHALL NOT blink or slide.

#### Scenario: Screen reader
- **WHEN** a screen reader user goes from insert to normal mode
- **THEN** the new mode is announced once, and the field still reads its text
