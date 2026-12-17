# Spec Delta

## ADDED Requirements

### Requirement: Pending asks on the desktop page
While an ask is open for the session, the conversation page SHALL show an "asking" banner above the composer, or at the bottom of the page when there is no composer. Clicking the banner or pressing `a` SHALL open the ask's form over the page. Closing the form without answering SHALL leave the ask open.

#### Scenario: Question while following
- **WHEN** Claude asks a question while the page follows the newest turn
- **THEN** the banner shows within 1 second and does not cover the newest turn's end

#### Scenario: Open with the key
- **WHEN** the reader presses `a` while an ask is open and no text field has focus
- **THEN** the ask's form opens with its first choice focused

#### Scenario: Dismiss without answering
- **WHEN** the reader closes the form with Esc
- **THEN** the form closes, the banner stays, and the terminal's dialog is unchanged

### Requirement: Ask forms are keyboard-operable
On the desktop page, an ask form SHALL be fully operable by keyboard. The arrow keys SHALL move between choices, Space SHALL toggle a multi-select choice, Enter SHALL submit, and digit keys SHALL pick a numbered choice, as in the terminal's dialog. The page's navigation keys SHALL NOT act while a form is open.

#### Scenario: Pick by number
- **WHEN** a single-select question form is open and the reader presses `2`
- **THEN** the second option is chosen and the answer is sent

### Requirement: The asked state follows the ask
The banner and form SHALL disappear within 2 seconds of the ask closing anywhere (answered, cancelled, or session ended). A form closed by another surface's answer SHALL say where it was answered.

#### Scenario: Answered on the phone while the form is open
- **WHEN** the desktop form is open and the reader answers on the phone
- **THEN** the desktop form closes, showing briefly "answered on the phone"
