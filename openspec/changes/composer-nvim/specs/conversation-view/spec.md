# Spec Delta

## ADDED Requirements

### Requirement: Fonts can be set
The person SHALL be able to set the font of the page's text and the monospace font used for code, paths and the composer in vim mode. Each setting SHALL take one font family or a list. Unset, the text SHALL use the system's interface font, and the monospace font SHALL be the system's companion to it. Standalone Markdown documents SHALL follow the same settings.

#### Scenario: Own monospace font
- **WHEN** the person sets the monospace font to an installed family
- **THEN** code blocks, inline code, paths, diffs and the composer in vim mode use it

#### Scenario: Font not installed
- **WHEN** the named family is not on the machine
- **THEN** the default of that setting is used

#### Scenario: Unsafe value
- **WHEN** the setting holds text that is not a list of family names, such as a closing brace or a `url()`
- **THEN** it is ignored and the page's other styles are unaffected
