# Spec Delta

## ADDED Requirements

### Requirement: Image markers in a prompt are chips
In a turn's prompt, each `[Image #N]` whose image the turn lists SHALL show as a chip in its place in the sentence. The images SHALL also show as thumbnails under the prompt. A marker with no listed image, and any marker inside code, SHALL stay plain text. Copying or selecting the prompt SHALL give the text as typed.

#### Scenario: Two images in a sentence
- **WHEN** a turn's prompt is "current style [Image #1], new section [Image #2]" and the turn lists both images
- **THEN** both markers show as chips where they were typed, and two thumbnails named `Image #1` and `Image #2` show under the text

#### Scenario: Marker without an image
- **WHEN** a prompt contains `[Image #1]` and the turn lists no image with number 1
- **THEN** the marker shows as plain text and has no hover or click behavior

#### Scenario: Copied prompt
- **WHEN** the reader copies a prompt that shows a chip
- **THEN** the copied text contains `[Image #1]` as typed

### Requirement: Hovering an image shows a preview
Resting the pointer on an image chip or an image thumbnail in a prompt SHALL show a larger preview of the image beside it, inside the window and at no more than the image's own size. Keyboard focus SHALL show it too. The preview SHALL close when the pointer and focus leave, on Esc and on scrolling. It SHALL NOT move the page's content or take focus.

#### Scenario: Hover a chip
- **WHEN** the reader rests the pointer on the chip `[Image #1]`
- **THEN** a preview of image 1 shows next to the chip, and nothing in the conversation moves

#### Scenario: Chip near the window's edge
- **WHEN** the chip is at the bottom right of the window
- **THEN** the whole preview shows inside the window

#### Scenario: Passing over
- **WHEN** the pointer crosses a chip without resting on it
- **THEN** no preview shows

#### Scenario: Keyboard
- **WHEN** the reader moves keyboard focus to a chip, then presses Esc
- **THEN** the preview shows, then closes, and focus stays on the chip

#### Scenario: Page attachment
- **WHEN** the reader rests the pointer on the thumbnail of an image attached from the page
- **THEN** the same preview shows

#### Scenario: Image no longer stored
- **WHEN** the reader hovers the chip of an image that retention removed
- **THEN** the preview says the image is no longer available

### Requirement: Chips and thumbnails work together
While a chip is hovered or focused, its thumbnail SHALL be marked. Activating a chip by click, Enter or Space SHALL open the image in the viewer, as its thumbnail does, with the prompt's other images to step through; closing the viewer SHALL return focus to the chip.

#### Scenario: Which thumbnail is it
- **WHEN** the reader hovers the chip `[Image #2]` in a prompt with three images
- **THEN** only the thumbnail of image 2 is marked

#### Scenario: Open from a chip
- **WHEN** the reader clicks the chip `[Image #2]`, then closes the viewer with Esc
- **THEN** the viewer opened on image 2, and focus is back on the chip with the scroll position unchanged
