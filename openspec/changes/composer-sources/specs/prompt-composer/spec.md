# Spec Delta

## ADDED Requirements

### Requirement: Word completion
When the caret is at the end of a word of at least three characters that is neither a `/` command nor an `@` mention, the composer SHALL offer up to 10 words of the session's catalogue that match it, ignoring case. The word already typed SHALL NOT be offered. When nothing matches, nothing SHALL show. Choosing a word SHALL replace the typed one, with no space added.

#### Scenario: An identifier Claude mentioned
- **WHEN** Claude's reply named `queryIndex` and the reader types `rename que`
- **THEN** `queryIndex` is offered, and choosing it makes the text `rename queryIndex` with the caret at its end

#### Scenario: Ordinary typing
- **WHEN** the reader types a word that matches nothing in the catalogue
- **THEN** no list opens and no "no match" text shows

#### Scenario: Caret inside a word
- **WHEN** the reader moves the caret into the middle of `queryIndex`
- **THEN** no word is offered

### Requirement: Word ranking
Words SHALL rank in this order: those that start with the typed text, those with a part that starts with it (after a separator or at an inner capital), those that contain it, then those that hold its characters in order from the same first character. Among equals, shorter words SHALL come first, then alphabetical order.

#### Scenario: Start before part
- **WHEN** the catalogue holds `buildIndex`, `indexCap` and `reindexAll` and the reader types `ind`
- **THEN** they are offered in the order `indexCap`, `buildIndex`, `reindexAll`

### Requirement: Words match without a round trip
Once the page has the catalogue, word suggestions SHALL follow typing without a request per keystroke. The page SHALL ask for the catalogue when the composer gets focus, and again while typing only when a turn has changed and the last answer is more than 30 seconds old.

#### Scenario: Slow connection
- **WHEN** every request takes two seconds and the catalogue is loaded
- **THEN** suggestions still change with each character typed

#### Scenario: Connection lost
- **WHEN** the connection drops after the catalogue was loaded
- **THEN** words are still offered from the last answer

### Requirement: Word completion can be missing
When the catalogue is refused, not found or not yet loaded, the composer SHALL offer no words and show no error. Typing, commands and file mentions SHALL be unaffected.

#### Scenario: Host without the route
- **WHEN** the host's proxy answers 404 for the word catalogue
- **THEN** no words are offered, and `/` and `@` complete as before

### Requirement: Skills in mid-text
When the caret is in a word that starts with `/` after whitespace and is not the text's first word, the composer SHALL list the user, plugin and MCP commands whose name matches. Built-in commands SHALL NOT be listed there. Choosing one SHALL replace the word with `/name` and a space, as text: the prompt SHALL still be sent as a prompt.

#### Scenario: Naming a skill
- **WHEN** the reader types `then use /prop` and chooses `opsx:propose`
- **THEN** the text becomes `then use /opsx:propose `, and Send does not read "Run"

#### Scenario: An absolute path
- **WHEN** the reader types `look in /usr/lo`
- **THEN** no command list is open

#### Scenario: A built-in command
- **WHEN** the reader types `please /comp`
- **THEN** `compact` is not listed

### Requirement: Passive lists
The word list and the mid-text skill list SHALL open with no row highlighted. Tab SHALL highlight the first row, and then Tab and Shift+Tab or the arrow keys SHALL move the highlight. While no row is highlighted, Enter and the arrow keys SHALL act as if no list were open. Pointing at a row SHALL NOT make Enter choose it.

#### Scenario: Enter is a newline
- **WHEN** the reader has typed `que`, the word list is open, and the reader presses Enter
- **THEN** a line break is inserted, no word is chosen, and nothing is sent

#### Scenario: Tab then Enter
- **WHEN** the word list is open and the reader presses Tab, then Enter
- **THEN** the first word is inserted

#### Scenario: Moving through lines
- **WHEN** the word list is open with nothing highlighted and the reader presses ArrowUp
- **THEN** the caret moves up a line in the text

## MODIFIED Requirements

### Requirement: File results stay in step with typing
File results SHALL be asked for after a short pause in typing, and an answer for an earlier query SHALL NOT replace the rows of a later one. The rows shown SHALL stay until newer ones arrive, so the list does not flicker; when the reader has typed further in the same word, they SHALL narrow at once to those that still match, unless none does. When newer rows arrive, a row the reader moved the highlight to SHALL stay highlighted if it is still listed; a highlight the reader has not moved SHALL be on the first row. When nothing matches, the list SHALL say so. When the workspace index was cut short, the list SHALL say that not every file is covered. When completion is unavailable, no list SHALL open and typing SHALL be unaffected.

#### Scenario: Slow answer
- **WHEN** the answer for `@co` arrives after the answer for `@comp`
- **THEN** the list keeps the rows for `comp`

#### Scenario: No match
- **WHEN** the reader types `@zzzz` and no path matches
- **THEN** the list shows "No files match"

#### Scenario: Narrowing while waiting
- **WHEN** the rows for `@co` show `Composer.tsx` and `config.ts`, and the reader types `m` on a slow connection
- **THEN** `config.ts` leaves the list at once, before the answer for `@com` arrives

#### Scenario: A better match arrives
- **WHEN** the first row is highlighted without the reader having moved, and an answer brings a better match above it
- **THEN** the better match is highlighted

### Requirement: Autocomplete keys
While the list of a leading `/` command or an `@` mention is open, ArrowUp and ArrowDown SHALL move the highlighted row, and Enter and Tab SHALL choose it. In a passive list, the keys SHALL act as "Passive lists" says, and Enter SHALL choose the highlighted row. In every list, Esc SHALL close the list only: the composer keeps focus and the draft is not written. Cmd+Enter and Ctrl+Enter SHALL send the text as typed. With no list open, these keys SHALL act as before. A click outside the list, or moving the caret out of the word, SHALL close it.

#### Scenario: Enter chooses
- **WHEN** the command list is open with `compact` highlighted and the reader presses Enter
- **THEN** `/compact ` is inserted and nothing is sent

#### Scenario: Esc closes the list first
- **WHEN** the reader presses Esc with the list open, then Esc again
- **THEN** the first press closes the list and the composer keeps focus, and the second writes the draft and leaves the composer

#### Scenario: The list stays closed
- **WHEN** the reader closed the list with Esc and keeps typing in the same word
- **THEN** the list stays closed until another word is started
