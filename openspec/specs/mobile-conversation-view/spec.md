# mobile-conversation-view Specification

## Purpose
The conversation's phone layout: the desktop page's reading, navigation, composing and answering features, reached by touch on a narrow screen instead of by keys and hover.

## Requirements

### Requirement: Phone layout
In the phone layout, the conversation SHALL fill the screen width, with a compact header (back, title, branch, pull request) and the composer at the bottom. Features that are reached by hover or keys on the desktop SHALL be reachable by touch.

#### Scenario: Narrow screen
- **WHEN** the conversation is shown in the phone layout on a 390-pixel-wide screen
- **THEN** no content needs horizontal page scrolling, except inside code blocks, tables and diagrams, which scroll on their own

### Requirement: Touch navigation
In the phone layout:
- a horizontal swipe SHALL go to the previous or next turn;
- a header button SHALL open the turns list as a drawer;
- a "follow" button SHALL show when follow mode is off, and turn it back on.

#### Scenario: Swipe to the previous turn
- **WHEN** the reader swipes right on the conversation
- **THEN** the previous turn's prompt is placed at the top, as `h` does on the desktop

#### Scenario: Back to live
- **WHEN** the reader has scrolled up and new content arrives
- **THEN** a pill with the count of new items shows, and tapping it returns to the end and follows

#### Scenario: Swipe inside a code block
- **WHEN** the reader swipes horizontally inside a code block that overflows
- **THEN** the code block scrolls and the turn does not change

### Requirement: Diagrams on the phone
A tap on a diagram SHALL open it full screen, where pinch zooms and drag pans. A swipe SHALL step through the turn's diagrams, and a close button SHALL return to the same place in the conversation.

#### Scenario: Open and return
- **WHEN** the reader taps a diagram, zooms in, then closes it
- **THEN** the conversation is at the same scroll position as before

### Requirement: Edited files and search as sheets
In the phone layout, the edited-files panel and search SHALL open as sheets from header buttons. A Markdown file SHALL open rendered and live, and closing it SHALL return to the same place.

#### Scenario: Open an edited file
- **WHEN** the reader opens the files sheet and taps an edited Markdown file
- **THEN** the file shows rendered, updates while Claude edits it, and Back returns to the conversation where it was

### Requirement: Pending ask in the conversation
While an ask is open for the session, the phone layout SHALL show an "asking" banner above the composer. Tapping the banner SHALL open the ask's form as a full-screen sheet. With several asks open, the sheet SHALL step through them.

#### Scenario: Question arrives while reading
- **WHEN** Claude asks a question while the reader is scrolled up in an older turn
- **THEN** the banner shows without moving the scroll position, and tapping it opens the question form

### Requirement: Composer above the keyboard
In the phone layout, the composer SHALL stay a bar at the bottom of the screen and expand in place when focused, never as a full-screen sheet. It SHALL sit directly above the on-screen keyboard, collapse to one line when it loses focus, and treat moving the app to the background as leaving it, so the draft is written.

#### Scenario: App backgrounded mid-draft
- **WHEN** the reader types in the composer, then switches to another app
- **THEN** the draft is written to the agent's shared draft, and the composer shows it when the reader returns

#### Scenario: The conversation stays visible while composing
- **WHEN** the reader focuses the composer on a phone
- **THEN** the bar expands in place above the keyboard and the conversation stays visible above it

#### Scenario: The box grows to a limit
- **WHEN** the reader types more lines than fit
- **THEN** the box grows with its text up to about 40% of the visible viewport and then scrolls, with Send (and Steer when supported) inline in the bar and the text at least 16px

#### Scenario: The keyboard opens
- **WHEN** the on-screen keyboard opens
- **THEN** the bar sits at the bottom of the visual viewport, the asking banner stays just above it, and the conversation's bottom padding follows the bar's height

### Requirement: Stop on the phone
In the phone layout, while Claude works and the session's controls are available, the bar SHALL show a Stop button at the right end of the prompt field's row, in the collapsed and the expanded bar alike. It SHALL be at least 44 by 44 CSS pixels, and the collapsed bar SHALL stay one row of the same height as without it. Tapping Stop SHALL NOT open or close the keyboard.

#### Scenario: Collapsed bar, Claude working
- **WHEN** Claude is mid-turn and the composer is not focused on a 375-pixel-wide screen
- **THEN** the bar is one row with the prompt field and a Stop button, and tapping Stop ends the turn

#### Scenario: Stop while typing
- **WHEN** the reader taps Stop with the keyboard open and text in the field
- **THEN** the turn is stopped, the keyboard stays open and the text is kept

### Requirement: Controls on the phone
In the phone layout, the collapsed bar SHALL show the permission mode as an icon badge in the prompt field's row, and the expanded bar SHALL show the mode chip and the model chip in the row with Send. A badge or chip SHALL open its picker as a sheet from the bottom that leaves the conversation visible above it. The confirmation for a looser mode SHALL be a sheet too, with Cancel and the confirm action as full-width buttons.

#### Scenario: Mode from the collapsed bar
- **WHEN** the reader taps the mode badge while the composer is not focused
- **THEN** the mode sheet opens without the keyboard, and picking "Plan" requests plan mode and closes the sheet

#### Scenario: Back to typing
- **WHEN** the reader opens the model sheet from the expanded bar and closes it
- **THEN** the draft was written when the sheet opened, and focus returns to the prompt field with its text

#### Scenario: Bypass on the phone
- **WHEN** the reader picks "Bypass permissions" in the mode sheet
- **THEN** a confirmation sheet names the mode and what it allows, and nothing is requested until the reader confirms

### Requirement: The expanded bar fits a small phone
On a 375-pixel-wide screen, the row with Send SHALL hold the mode chip, the model chip, Steer when offered and Send on one line without horizontal scrolling. Chips SHALL shorten their text before any button is pushed out, and each SHALL stay at least 44 pixels wide.

#### Scenario: Longest labels
- **WHEN** the session is in bypass mode on `sonnet[1m]` at effort `xhigh`, steering is offered, and the bar is expanded on a 375-pixel-wide screen
- **THEN** both chips, Steer and Send are fully inside the bar, and the chips' text is ellipsized

### Requirement: Autocomplete on the phone
In the phone layout, an autocomplete list SHALL open directly above the prompt field, as wide as the bar, over the bottom of the conversation. It SHALL NOT change the bar's height or the conversation's scroll position, and it SHALL never reach under the header: about four and a half rows show, and the rest scroll. Rows SHALL be at least 44 pixels tall. Tapping a row SHALL choose it and keep the keyboard open.

#### Scenario: Keyboard open on a small phone
- **WHEN** the reader types `/` with the keyboard open on a 375 by 812 screen
- **THEN** the list shows between the header and the prompt field, the newest turn is still partly visible, and the bar is as tall as before

#### Scenario: Tap to choose
- **WHEN** the reader taps `compact` in the list
- **THEN** the field reads `/compact `, the keyboard is still open, and the caret is at the end

#### Scenario: Scrolling the list
- **WHEN** the reader drags inside the list
- **THEN** the list scrolls, and the conversation neither scrolls nor changes turn

### Requirement: Touch targets of the controls
In the phone layout, every control this capability adds (Stop, the mode badge, chips, sheet rows, list rows and the confirmation's buttons) SHALL have a touch target of at least 44 by 44 CSS pixels. Reasons for disabled options SHALL be visible text, never only a hover hint.

#### Scenario: Disabled mode on the phone
- **WHEN** Claude is busy in plan mode and the reader opens the mode sheet
- **THEN** "Default" is disabled, and the reason shows under its name

### Requirement: Attaching on the phone
In the phone layout, the attach control SHALL sit in the composer bar beside the text field, in both its collapsed and its expanded state, with a touch target of at least 44 pixels. Tapping it SHALL open the system's chooser, which offers taking a photo, the photo library and files. Choosing SHALL NOT need the keyboard to be open.

#### Scenario: Take a photo
- **WHEN** the reader taps the attach control, chooses to take a photo, and accepts it
- **THEN** the photo shows as a chip in the composer bar and uploads

#### Scenario: Several from the library
- **WHEN** the reader picks three photos from the photo library
- **THEN** three chips show and upload

#### Scenario: Collapsed bar
- **WHEN** the composer is not focused and holds no attachments on a 375×812 screen
- **THEN** the bar is one row holding the attach control and the one-line text field

### Requirement: Attachments keep the bar a bar
In the phone layout, attachments SHALL add one row of chips to the composer bar, scrolling sideways, never wrapping, and the bar SHALL stay at the bottom, above the keyboard when it is open. While the composer holds attachments, Send SHALL show whether or not the text field is focused. With the keyboard open, the conversation SHALL keep at least a third of the visible viewport.

#### Scenario: Ten photos with the keyboard open
- **WHEN** ten photos are attached and the keyboard is open on a 375×812 screen
- **THEN** the chips are one row that scrolls sideways, the bar sits above the keyboard, and at least a third of the visible viewport still shows the conversation

#### Scenario: Send without the keyboard
- **WHEN** the reader attaches a photo from the collapsed bar and types nothing
- **THEN** Send shows in the bar and sends the photo, without the keyboard opening

#### Scenario: Long text with attachments
- **WHEN** the reader types many lines while attachments are present
- **THEN** the text field stops growing earlier and scrolls, so the bar still leaves the conversation its third

### Requirement: Full-screen image viewer on the phone
In the phone layout, tapping an image attachment, in a prompt or in the composer, SHALL open it full screen. There, pinch and double-tap SHALL zoom, a drag SHALL pan a zoomed image, a sideways swipe SHALL step through the prompt's images, and a downward swipe or the close button SHALL return to the conversation at the same place. Turn swipes SHALL NOT act while the viewer is open.

#### Scenario: Zoom and dismiss
- **WHEN** the reader taps a thumbnail, pinches to zoom into a detail, double-taps to fit, then swipes down
- **THEN** the image zooms, fits again, and the viewer closes with the conversation at the same scroll position

#### Scenario: Swipe between images
- **WHEN** a prompt has three images and the reader swipes left in the viewer
- **THEN** the next image shows, and the conversation behind does not change turn

#### Scenario: Swipe down while zoomed
- **WHEN** the image is zoomed in and the reader drags down
- **THEN** the image pans and the viewer stays open

### Requirement: Files open from the phone
In the phone layout, tapping a text attachment SHALL open it as a full-screen sheet of plain text with a close control. Tapping a PDF SHALL hand it to the system's viewer or share sheet, and closing that SHALL return to the conversation at the same place.

#### Scenario: Open a log
- **WHEN** the reader taps a log file's chip in a prompt
- **THEN** the log's text shows full screen, and Close returns to the same place in the conversation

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
