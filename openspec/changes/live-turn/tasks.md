# Tasks

## 1. Check the engine's stream behaviour

- [x] 1.1 In a scratch mod loaded with `--plugin-dir` in an isolated session (scratch `MDP_RUN_DIR`, never the user's daemon), log on each `turn.step`: `e.messageCount`, the chunk kinds, and `$.session.messages().length` both mid-stream and after the result. Record in design.md D2 whether the transcript grows before the step returns. Verify: the note is in design.md, and D2's guard matches what was seen.

## 2. Daemon: `working` on the index

- [x] 2.1 Add `working?: boolean` to `SessionIndex` in `src/shared/model.ts`. Add a `withLive(idx)` helper in `src/daemon/routes.ts` that sets it (`last turn unsealed && pushed.has(id)`). Use it for GET `/index` (with `working` in the ETag `extra`), the `index` SSE event in the ingest handler and the `fresh()` replay. Verify: route tests in `src/daemon/routes.test.ts` cover working true mid-turn, false after `ended`, and false for an unsealed session that has not pushed since start; plus a 304 not served after `working` flips.
- [x] 2.2 Emit an `index` event when a push flips `working` but leaves the index signature unchanged, such as the first push after a daemon restart. Verify: a routes test sees the event on the SSE stream.

## 3. Mod: push points and session-end seal

- [x] 3.1 In `hooks/register.tsx`, request a push after `next(e)` in `turn.start` (main loop only) and before `next(e)` in the catch-all `tool.call`, keeping the existing `finally` push. Verify: `npm test` passes, and a unit test of the hook wiring, or a test in `push.test.ts` on the deps, shows a running call pushed before its result.
- [x] 3.2 Seal on leave: in `session.end`, and in `session.load` when the id changes, `await pusher.request(deps, { ended: true })` for the old conversation before `pusher.reset()` and the teardown. Verify: a test drives the pusher through load to a new id and asserts an `ended` push for the old id came first.

## 4. Mod: streamed draft

- [x] 4.1 Add draft support to `hooks/push.ts`. Write a pure `withDraft(messages, draft)` that appends `{ role: 'assistant', text, toolUses: [] }` while its text is non-empty and the last message does not already hold it (the draft is only the block still streaming; see design D2), plus a small throttle helper: leading and trailing, 400 ms, with an injectable clock. Verify: `hooks/push.test.ts` covers append, the drop once the transcript holds the same text, empty text, and the throttle's leading and trailing pushes on a fake clock.
- [x] 4.2 Add the `turn.step` stream hook in `register.tsx` (main loop only). It yields every chunk unchanged, collects `text` chunks into the draft, asks the throttle for pushes, and in try/finally clears the draft and requests a final push. `depsOf($).messages()` applies `withDraft`. Verify: `npx tsc -p .` (or the repo's typecheck) and `claude plugin validate .` pass, and `npm test` passes.
- [x] 4.3 Live check in an isolated session (scratch `MDP_RUN_DIR` and `HC_SESSION` per the separate-herdr-app rule). Ask for a long reply with no tools, then one with a 30 s `sleep` Bash call. Watch the page: text grows during the reply, the prompt shows at once, the Bash call shows as running before it returns, and the final turn holds the reply once. Verify: screenshots or recorded observations, with the scratch session and daemon torn down afterwards.

## 5. Page: working indicator

- [x] 5.1 Pass `working` through `data/session.ts`, from the index fetch and index events. Add `WorkingIndicator` to `ConversationList.tsx` after the sections: `role="status"`, `aria-live="polite"`, `data-testid="working"`, a spinner and "Working…". Style it in `conversation.css`, with a still mark under `prefers-reduced-motion`. Verify: `npm run build` passes.
- [x] 5.2 Add an e2e spec, `e2e/working.spec.ts`. The fixture pushes a live turn, so the indicator shows at the end and stays in view while following. An `ended` push hides it within 1 s. A sealed session shows none. With reduced motion emulated, no animation runs. The phone layout with the composer open shows it above the bar. Verify: `npx playwright test e2e/working.spec.ts` passes, and the existing `embed.spec.ts` and `phone*.spec.ts` still pass.

## 6. Integration and release

- [x] 6.1 Run the full `npm test` and `npm run e2e` (the known flake `upgrade.spec.ts` is allowed one retry) and `openspec validate live-turn --strict`. Verify: all exit 0.
- [x] 6.2 Bump to 1.3.0 (package.json and plugin manifest), build, and commit on `main` after the user approves. Verify: `git log` shows the release commit and the built `dist/` matches.

## Workflow follow-up

- When the user asks: push, update the plugin in all accounts, bump herdr-app's codeload pin to the release commit, test, push, and run `dots apply herdr-app`.
- Archive the change with `/opsx:archive` after release.
