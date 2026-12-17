# Spec Delta

## MODIFIED Requirements

### Requirement: Sending
Cmd+Enter or Ctrl+Enter in the composer SHALL submit its text as the agent's next prompt. Alt+Enter SHALL steer the running turn, and only when the agent supports steering. The composer SHALL also show a Send button, and a Steer button when the agent supports steering, which act as these keys do. On success the composer SHALL clear and the page SHALL keep following the conversation. On failure the text SHALL stay in the composer with the reason shown.

#### Scenario: Send
- **WHEN** the reader presses Cmd+Enter with text in the composer
- **THEN** the text is sent, the composer clears, and the new prompt appears in the conversation when the agent records it

#### Scenario: Send button
- **WHEN** the reader clicks or taps Send with text in the composer
- **THEN** the text is sent exactly as with Cmd+Enter

#### Scenario: Steer not supported
- **WHEN** the agent does not support steering
- **THEN** Alt+Enter does nothing, and the composer shows no Steer button and no steer hint

#### Scenario: Agent in a dialog
- **WHEN** a submit fails because the agent has a dialog open
- **THEN** the text stays in the composer and the reason is shown

## ADDED Requirements

### Requirement: Composer through a proxy
When the conversation is mounted with a host-supplied transport, the composer SHALL read, write and send the draft through that transport, with the same sync, conflict and send behaviour as on the desktop page.

#### Scenario: Conflict on the phone
- **WHEN** the draft was changed in KoalaVim after the phone's composer fetched it, and the phone's composer is then left with different text
- **THEN** the phone shows the conflict with both texts, offering to keep its version or take KoalaVim's
