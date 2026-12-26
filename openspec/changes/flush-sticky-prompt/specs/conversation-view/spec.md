# Spec Delta

## ADDED Requirements

### Requirement: Table headers stick under the stuck prompt
While a table in a reply scrolls under a stuck prompt, a table header that sticks SHALL sit directly under the stuck prompt, neither hidden behind it nor separated from it by a gap.

#### Scenario: Long table in a reply
- **WHEN** the reader scrolls through a table taller than the screen on the desktop page, with the header collapsed or pinned
- **THEN** the table's header row stays fully visible with its top edge at the stuck prompt's bottom edge

### Requirement: Prompt boxes fit their text
A prompt's box in the conversation SHALL end after its last line with the same space below the text as above it, whatever kind of block the prompt ends with.

#### Scenario: One-word prompt
- **WHEN** a turn's prompt is "yes"
- **THEN** its box is one line of text tall plus equal space above and below, with no empty line

#### Scenario: Prompt of several paragraphs
- **WHEN** a prompt has three paragraphs
- **THEN** the space between the paragraphs is kept and no extra space follows the last one

#### Scenario: Prompt ending in a list or code block
- **WHEN** a prompt ends with a list or a code block
- **THEN** no extra space follows it inside the box

## MODIFIED Requirements

### Requirement: Sticky prompts
Each turn's prompt SHALL stick at the top while any part of its turn is in the viewport: flush with the top edge of the screen while the header is collapsed, and flush with the header's bottom edge while it is pinned. No conversation content SHALL show above a prompt stuck in place. The next turn's prompt SHALL push it out as it arrives.

#### Scenario: Reading a long reply
- **WHEN** the reader scrolls through a long reply
- **THEN** that turn's prompt stays visible at the top

#### Scenario: Header collapsed
- **WHEN** a prompt is stuck and the header is collapsed
- **THEN** the stuck prompt starts at the top edge of the screen and no line of the reply shows above it

#### Scenario: Header pinned
- **WHEN** a prompt is stuck and the header is pinned open
- **THEN** the stuck prompt starts at the header's bottom edge with no gap between them

#### Scenario: Pinning while a prompt is stuck
- **WHEN** the reader pins or collapses the header while a prompt is stuck
- **THEN** the stuck prompt moves to the new top edge with no gap

#### Scenario: Opening the collapsed header
- **WHEN** a prompt is stuck, the header is collapsed and the pointer moves to the top edge
- **THEN** the header opens over the stuck prompt and the content does not move

#### Scenario: Next turn arrives
- **WHEN** the next turn's prompt reaches the stuck prompt
- **THEN** it pushes the stuck prompt off and becomes the stuck one

#### Scenario: A turn at its start
- **WHEN** the reader jumps to the start of a turn
- **THEN** its prompt shows in full near the top and no part of the previous turn's stuck prompt is visible
