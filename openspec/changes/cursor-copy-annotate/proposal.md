# Proposal

## Why

Reading on the page is keyboard-driven, but taking something from it is not. Copying a command, a path or two lines of a reply needs the mouse, and commenting on a passage means copying it into the composer by hand and describing where it came from. The reader lives in vim, where all of this is a few keys.

## What Changes

- **Cursor mode.** `v` puts a block cursor on the text, and vim's reading keys take over: motions with counts, `f`/`t`, `{`/`}`, `gg`/`G`, `/` with `n`/`N`, `v` and `V` selection, text objects (`iw`, `ap`, `i"`, `a(`…) and `y`. `Esc` steps back out to the page's keys, which do not change.
- **Quick copy.** `y` outside a selection puts short letter labels on what is on screen (code blocks, inline code, links, paragraphs, prompts, tool calls, diff hunks). Typing a label copies that thing.
- **Notes.** `a` shows the same labels to pick what to comment on, or comments on the selected text. Notes stay marked on the text and listed above the composer, where they can be edited or deleted. They go out with the next prompt as quote and note, like code review comments.
- All of this works in the conversation, the review of changes, the open file and the agent view, on the desktop layout.
- **BREAKING** (keys): a pending ask opens with `Enter` instead of `a`.
- **BREAKING** (keys): in the review, `m` marks a file viewed instead of `v`.

Not in this change: the phone layout, the standalone document page (`/f/<hash>`), editing keys, registers, macros, marks and blockwise selection.

## Capabilities

### New Capabilities
- `text-cursor`: a cursor on the page's text with vim motions, selection, text objects and yank.
- `quick-copy`: letter labels on what is on screen, and copying a labelled thing.
- `annotations`: notes on passages: making, marking, listing, editing and keeping them.

### Modified Capabilities
- `conversation-navigation`: the page's keys stand down in cursor mode and while labels show.
- `conversation-view`: a pending ask opens with `Enter`, and the key press that opens it cannot also answer it.
- `change-review`: `m` marks the current file viewed; the review's keys stand down in cursor mode and while labels show.
- `subagents`: the agent view's keys stand down in cursor mode and while labels show.
- `prompt-composer`: a send carries the notes.

## Impact

- **Web page:** new `src/web/conversation/cursor/` and `src/web/conversation/notes/`; changes to `keys.ts`, `review/keys.ts`, `FileView.tsx`, `agents/AgentView.tsx`, `list/controller.ts`, `search/`, `asks/`, `draft.ts` and `Composer.tsx`.
- **Plugin:** `hooks/queue-client.ts` keeps 100,000 characters of a queued prompt instead of 20,000, as the daemon does.
- **Daemon, protocol, herdr-app host:** no change. A note becomes part of the prompt's text in the page.
- **Dependencies:** none added.
- **Embed:** the desktop layout of the embed gets the same keys; the phone layout is unchanged.
- **Docs and tests:** the README's key tables; `e2e/asks.spec.ts` and `e2e/review-keys.spec.ts` use the keys that move.
