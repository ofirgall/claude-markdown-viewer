# Proposal

## Why

The conversation page (desktop `mdp` and the phone embed) shows a turn mostly once it is over. The mod pushes the transcript only when a tool call returns and when the turn completes. So:

- a new prompt does not appear until the first tool call returns;
- a running tool call is invisible until it finishes;
- text Claude writes is not shown as it is written, so a reply without tool calls appears all at once at the end.

There is also no sign that Claude is still working. A reader can't tell a turn that's thinking from one that has stopped. This matters most on the phone, where the page is the only view of the session.

## What Changes

- **The mod pushes during the turn**, not only after tool calls and at its end:
  - when the turn starts, so the prompt appears at once;
  - when a tool call starts, so it shows as running;
  - when each model response ends;
  - while the model writes text. The mod follows the response as it streams and pushes the text so far as a draft message, at most every 400 ms. The real message replaces the draft when the transcript records it.
- **The mod seals the live turn when the session ends** (exit, `/clear` and the like), so a closed session does not look as if it is still working.
- **The session index says whether Claude is working.** This is a new `working` flag: the newest turn is not sealed and the session's mod has pushed since the daemon started. The daemon keeps it current on the live event stream.
- **The conversation page shows a working indicator.** While `working` is true, a spinner with "Working…" sits at the bottom of the conversation, after the live turn. It goes away when the turn is sealed. On the phone it sits at the end of the conversation, above the composer bar. The desktop page and the embed share it, so herdr-mobile gets it with no host change beyond bumping the dependency.

No push-protocol, storage-format or embed-API change; nothing **BREAKING**.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `preview-daemon`: adds requirements for when the mod pushes during a turn (streamed text included), for sealing on session end, and for the index's `working` flag.
- `conversation-view`: adds the working indicator at the end of the conversation.

## Impact

- **Mod:** `hooks/register.tsx` gets the new push points, a `turn.step` stream hook and a session-end seal. `hooks/push.ts` gets an optional draft message added to the pushed messages, plus a throttle.
- **Daemon:** `src/daemon/routes.ts` puts `working` in the index response and its ETag. `src/daemon/sse.ts` or `routes.ts` sends an index event when `working` changes. `src/shared/model.ts` gets `SessionIndex.working`.
- **Page:** `src/web/conversation/ConversationList.tsx`, plus CSS in `conversation.css` and `phone.css`. `data/session.ts` passes `working` through.
- **Tests:** unit tests for the draft and throttle in `hooks/push.test.ts`, for `working` in the daemon route tests, and an e2e spec for the spinner.
- **herdr-app:** pin bump only (same as earlier releases).
- **Release:** 1.3.0.
