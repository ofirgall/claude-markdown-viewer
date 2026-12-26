# Proposal

## Why

Two spacing defects make the conversation page look unfinished. The stuck prompt floats below the top of the screen, so lines of the reply show in the gap above it. Every prompt in the conversation also carries an empty line under its text, which makes a one-word prompt look two lines tall.

## What Changes

- The stuck prompt sits flush at the top: at the screen's top edge when the header is collapsed, directly under the header when it is pinned. No conversation text shows above it.
- The collapsed header's handle is drawn over the stuck prompt, and hovering the top edge still opens the header.
- A turn scrolled to its start lines up with the same top edge, and nothing of the previous turn's stuck prompt shows above it.
- Table headers inside a reply stick directly under the stuck prompt. Today, with the header pinned, they stick behind it.
- A prompt's box ends right after its text, with equal space above and below, whatever its last block is (paragraph, list, code).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `conversation-view`: "Sticky prompts" now requires the stuck prompt to be flush with the top. New requirements cover table headers under the stuck prompt and the prompt box's spacing.

## Impact

- `src/web/conversation`: `conversation.css`, `viewport.ts`, `list/controller.ts`, and the callers that work out where the uncovered area starts (`keys.ts`, `search/state.ts`, `cursor/surface.ts`, and those that use `barBottom()`).
- `src/web/embed/index.tsx`: clears one more CSS variable on unmount. The phone layout and the embed share this code and get the same result.
- Tests: `e2e/sticky.spec.ts`, `e2e/header.spec.ts`, `e2e/keys.spec.ts`, `e2e/embed.spec.ts`. The committed `dist/` is rebuilt.
- No daemon, protocol or dependency changes. The older `web/` page is not touched.
