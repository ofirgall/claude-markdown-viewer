# Proposal

## Why

A prompt typed in the terminal with a pasted image shows as the literal text `[Image #1]` on the conversation page. The reader cannot see what the prompt was about, although the page already shows, opens and serves images attached from its own composer.

## What Changes

- The daemon finds the images of terminal prompts in the session's own Claude Code transcript file and stores them with the session's other attachments.
- A turn whose prompt carried terminal images lists them as attachments, each with its `[Image #N]` number when known. This includes images passed to a slash command.
- On the page, `[Image #N]` in a prompt becomes a chip. Hover or keyboard focus shows a preview of the image; click, tap or Enter opens the existing viewer.
- The same images also show as thumbnails under the prompt, named `Image #N`, as page attachments do today. Hovering a chip marks its thumbnail.
- Thumbnails of images attached from the page get the same hover preview.
- Conversations recorded before this change get their images when they are opened, as long as their transcript file still exists.
- `[Image #N]` with no image behind it (typed or quoted text) stays plain text.

Out of scope: images in tool calls and results, images in subagents' conversations, images in the terminal itself, and chips in the sticky prompt bar, the turns list and search results (these keep the plain text and the existing attachment count).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `prompt-attachments`: adds images pasted in the terminal as a second source of a turn's attachments: how they are found, stored, numbered and filled in for older conversations.
- `conversation-view`: adds image chips in the prompt's text and the hover preview for chips and thumbnails.
- `mobile-conversation-view`: adds opening an image from its chip by touch, where there is no hover.

## Impact

- **Daemon**: a new transcript reader; `store.ts` and `ingest.ts` (images kept on a turn's record, a turn revised when its images arrive); `attachments.ts` (storing found images); `routes.ts` (when to look, telling open pages).
- **Mod**: `hooks/register.tsx` and `hooks/push.ts` send the transcript's path with a push.
- **Shared model**: `Attachment` gains an optional number and `IngestBody` an optional path. The data protocol goes from 1.5 to 1.6; fields are only added.
- **Page and embed**: `TurnView.tsx`, `attachments/`, and the rebuilt `dist/`. No new route, so host proxies need no change.
- **Dependencies**: none added. The daemon now relies on the format of Claude Code's transcript file, which is not a documented API; when it cannot be read, prompts show as they do today.
