# Spec Delta

## ADDED Requirements

### Requirement: Image chips open by touch
In the phone layout, tapping an image chip in a prompt SHALL open the image in the full-screen viewer, as tapping its thumbnail does. No hover preview SHALL show there. The chip's touch area SHALL be at least 24 CSS pixels high without changing the line's height; the thumbnail under the prompt is the full-size touch target for the same image.

#### Scenario: Tap a chip
- **WHEN** the reader taps the chip `[Image #2]` in a prompt with two images
- **THEN** the second image opens full screen, and no preview shows before or after

#### Scenario: Long press on a chip
- **WHEN** the reader long-presses a chip
- **THEN** no preview shows, and the conversation does not change turn
