# Spec Delta

## ADDED Requirements

### Requirement: Opening an ask never answers it
The key press that opens an ask's form SHALL NOT also act in it, however long the key is held. The banner SHALL show the key only while the key opens the form, and in cursor mode `Enter` SHALL NOT open it.

#### Scenario: Held Enter
- **WHEN** a permission ask is open and the reader holds `Enter` on the page for two seconds
- **THEN** the form opens and nothing is answered until the key is released and pressed again

#### Scenario: Cursor mode
- **WHEN** an ask is open and cursor mode is on
- **THEN** the banner shows no key, and `Enter` acts on the text under the cursor

## MODIFIED Requirements

### Requirement: Pending asks on the desktop page
While an ask is open for the session, the conversation page SHALL show an "asking" banner above the composer, or at the bottom of the page when there is no composer. Clicking the banner or pressing `Enter` on the page SHALL open the ask's form over the page. Closing the form without answering SHALL leave the ask open.

#### Scenario: Question while following
- **WHEN** Claude asks a question while the page follows the newest turn
- **THEN** the banner shows within 1 second and does not cover the newest turn's end

#### Scenario: Open with the key
- **WHEN** the reader presses `Enter` while an ask is open and neither a text field nor a button or link has focus
- **THEN** the ask's form opens with its first choice focused

#### Scenario: Dismiss without answering
- **WHEN** the reader closes the form with Esc
- **THEN** the form closes, the banner stays, and the terminal's dialog is unchanged
