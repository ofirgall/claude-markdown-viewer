# Proposal

## Why

The bottom of the desktop page is three stacked bands (the status line, the prompt field, the controls row) that take 116 px at rest and show the model and effort twice. In a narrow pane the key hint wraps and squeezes the chips until "Bypass permissions" is unreadable, and an unknown context shows as a green, healthy-looking dash.

## What Changes

- On the desktop the composer is one floating island: a single line at rest, a card with a toolbar while it is used.
- The status, the running agents indicator and the controls move into it. The model shows once.
- The island's border is the same in every state: not red for bypass, not blue on focus, not animated while Claude works. Bypass is a red chip, named in both states.
- Steer shows only while Claude works. `Alt+Enter` is unchanged.
- An unknown context is an empty, neutral ring.
- The phone layout and a page without a composer keep the status row and the floating agents indicator.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `prompt-composer`: the island, its border, the controls row, Steer.
- `conversation-view`: where and how the status shows with a composer.
- `subagents`: the indicator is part of the desktop composer.

## Impact

- `src/web/conversation`: `Composer.tsx`, `island.css` (new), `composer-shown.ts` (new), `status/StatusStrip.tsx`, `agents/AgentsChip.tsx`, `App.tsx`. The embed's desktop layout gets the same result.
- The status line's model picker hook in `ui.ts` is removed: nothing can reach it any more.
- No daemon, protocol or dependency changes.
