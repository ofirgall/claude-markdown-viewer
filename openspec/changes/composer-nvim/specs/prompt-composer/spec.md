# Spec Delta

## MODIFIED Requirements

### Requirement: Page keys yield to the composer
While the composer has focus, the page's navigation and toggle keys SHALL NOT act. Esc SHALL write the draft, leave the composer and return the keys to the page. In vim mode Esc SHALL do so only from normal mode with nothing pending (composer-vim). A page key SHALL focus the composer.

#### Scenario: Typing letters
- **WHEN** the reader types "jkhl" in the composer
- **THEN** the letters go into the text, and the page neither scrolls nor moves between turns

#### Scenario: Focus key
- **WHEN** the reader presses `i` on the page
- **THEN** the composer opens and takes focus with the latest draft

#### Scenario: Esc in vim mode
- **WHEN** vim mode is on and the reader presses Esc in insert mode
- **THEN** the composer goes to normal mode and keeps the focus

### Requirement: Stop shortcut
On the desktop page, Cmd+. or Ctrl+. SHALL stop the running turn, from the composer and from the page alike, and do nothing when no Stop button shows. Esc SHALL NOT stop Claude: in the composer it keeps writing the draft and leaving (in vim mode, from normal mode only), and on the page it keeps closing what is open.

#### Scenario: From the composer
- **WHEN** the reader presses Cmd+. while typing in the composer and Claude is mid-turn
- **THEN** the turn is stopped, the text stays in the composer, and the composer keeps the focus

#### Scenario: Esc is unchanged
- **WHEN** vim mode is off and the reader presses Esc in the composer while Claude is mid-turn
- **THEN** the draft is written and the composer loses focus, and Claude's turn goes on

#### Scenario: Esc in vim mode while Claude works
- **WHEN** vim mode is on, Claude is mid-turn, and the reader presses Esc in the composer in any vim mode
- **THEN** Claude's turn goes on
