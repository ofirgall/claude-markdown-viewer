# Spec Delta

## MODIFIED Requirements

### Requirement: Agents keys
On the desktop page, a key SHALL toggle the agents list. The arrow keys SHALL move between its entries, Enter SHALL open the focused entry, and Escape SHALL close the list and return the focus to where it was. Agent rows SHALL be reachable with Tab and toggled with Enter or Space. While the agent view is open it SHALL own the scrolling keys and Escape, and the conversation's keymap SHALL stand down. Cursor mode, labels and a note field SHALL own the keys over the agent view while they show. Keys SHALL do nothing while the reader types.

#### Scenario: Open an agent by keys
- **WHEN** the reader presses the agents key, moves to the second entry with the down arrow and presses Enter
- **THEN** the agent view opens on that agent, with the focus in it

#### Scenario: Escape from the agent view
- **WHEN** the reader presses Escape in the agent view
- **THEN** the view closes and the focus returns to the control that opened it

#### Scenario: Typing
- **WHEN** the reader types the agents key's letter in the composer
- **THEN** the letter is typed and the list does not open

#### Scenario: Escape in cursor mode
- **WHEN** the reader presses Escape in cursor mode in the agent view
- **THEN** cursor mode ends and the agent view stays open
