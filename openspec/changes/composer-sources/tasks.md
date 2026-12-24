# Tasks

Group headings end with the part they touch: `[daemon]`, `[ui]`, `[herdr-app]` (another repository) or `[integration]`. Live checks run only in isolated sessions, never in the user's own herdr window.

## 1. Source interface [ui]

- [x] 1.1 Add the `Source` interface (design D1) and move `command` and `file` behind it in `src/web/conversation/complete/`, with no change in behaviour. Verify: `npm run typecheck`, `complete.test.ts` and `e2e/complete.spec.ts` pass with no edits to the tests.
- [x] 1.2 Add passive lists (D5): highlight `-1` at open, Tab and Shift+Tab, arrows only once a row is highlighted, hover without highlight, `aria-activedescendant` absent while nothing is highlighted. Verify: unit tests with a fake passive source cover each scenario of "Passive lists", and the active lists' key tests still pass.

## 2. Word catalogue [daemon]

- [x] 2.1 Add `src/daemon/words.ts` with the extraction (D3). Verify: `words.test.ts` covers inner capitals, digits, `_`, `$`, `.` and `/`, hyphens in and out of code, trailing punctuation, "e.g.", hashes, UUIDs, the 4 and 80 limits, and non-Latin letters.
- [x] 2.2 Add the per-session catalogue: newest turn first, the 5,000 cap, edited files' base names, the LRU for sealed turns, the live turn on request. Verify: tests cover order, the cap keeping the newest turn, a live turn gaining a word, tool output and subagent text left out, and that a capped session does not read its older turns.
- [x] 2.3 Register `GET /api/s/<id>/words` with `guard()`, ETag and compression, and add `WordsAnswer` to `src/shared/controls-protocol.ts`. Document the route in `README.md` beside the other session routes. Verify: `routes-words.test.ts` covers 200, 304, 404 for an unknown session, and refusal without credentials.

## 3. Word completion on the desktop [ui]

- [x] 3.1 Add the `word` trigger, the matcher and its ranking. Verify: unit tests cover the scenarios of "Word completion" and "Word ranking", words inside a `/` command's name and an `@` mention not triggering, and a match over 5,000 words staying under 4 ms.
- [x] 3.2 Add the word source: load on focus, the refresh rule, `If-None-Match`, no retry after a 404, a 30 s wait after a 503 or a network error with the old words kept. Verify: unit tests with a fake transport cover each case and count the requests while typing.
- [x] 3.3 Render words in `CompleteList.tsx` with matched characters marked, the announcement and accessible names, and describe word completion and its keys in `README.md`. Verify: e2e covers `rename que` → Tab → Enter, Enter as a newline, ArrowUp moving the caret, Esc, a resting pointer with Enter, and a 404 leaving `/` and `@` working.

## 4. Skills in mid-text and narrowing files [ui]

- [x] 4.1 Add the `skill` trigger and source over the existing catalogue, by name only and without built-ins, and mention it in `README.md`. Verify: tests cover the scenarios of "Skills in mid-text", and e2e shows Send not reading "Run".
- [x] 4.2 Narrow file rows while an answer is pending and keep the highlight by path (D8). Verify: unit tests cover narrowing, none surviving, a shortened query, the highlight following its row once the reader has moved it, and an untouched one staying first; e2e with a delayed `paths` answer shows the narrowed rows before it arrives.

## 5. Word chips on the phone [ui]

- [ ] 5.1 Check D7 on a real Android phone (Gboard) and a real iPhone with a scratch page: replace the word during composition, then type a space. Record what each browser does in design.md D7 and correct the approach if needed. Verify: D7 no longer says "not verified".
- [x] 5.2 Add `WordChips.tsx` and its styles for both themes, in the page's phone layout and the embed. Verify: `e2e/phone-controls.spec.ts` gains cases at 375×812 for one row, 44 px height, an unchanged bar height and scroll position, a tap keeping focus, a sideways drag not changing turn, and Enter as a newline.
- [x] 5.3 Apply D7's composition handling. Verify: a test that dispatches composition events around a tap ends with the word exactly once.
- [x] 5.4 Cover the embed: words through a host transport, and none after a 404. Verify: `e2e/embed.spec.ts` covers both, and the README's embed section names the route a host must forward.

## 6. Phone host [herdr-app]

- [x] 6.1 In `~/workspace/personal/herdr-app/mobile-web/host/src/mdp/proxy.ts`, add `GET words` with no query parameters to `allow()`, and add it to the route table in `mobile-web/README.md`. Verify: `host/test/mdp/proxy.test.ts` covers the forwarded route, the 304 with the session's tag, and an extra query parameter being dropped.

## 7. Integration [integration]

- [x] 7.1 Run `npm run typecheck`, `npm test`, `npm run build` and `npm run e2e`. Verify: all pass and the rebuilt `dist/` is part of the change.
- [ ] 7.2 Rebuild the phone app with the new embed and try it on a real phone against an isolated session, with about 500 ms of added latency. Verify: chips follow typing without waiting, `@` rows narrow at once, and a session on a remote machine offers that machine's words.

## Workflow follow-up

- When archiving, extend the Purpose of `openspec/specs/prompt-completion/spec.md` to name the word catalogue.
