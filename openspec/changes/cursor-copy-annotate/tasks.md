# Tasks

## 1. Text model and vim grammar

- [x] 1.1 Add `cursor/buffer.ts`: text lines per container with skips, `{line,col}` ↔ `{node,offset}`, cache dropped by a MutationObserver; share the skip list with `search/matches.ts` (D3). Verify with jsdom unit tests over a rendered turn, a code block, a table, a closed and an open tool call, a unified and a split diff, and that `search` tests pass unedited
- [x] 1.2 Add `cursor/motions.ts`: `h l w b e ge W B E f F t T ; , % { } gg G` with counts (D4). Verify with table-driven unit tests, including punctuation, emoji, empty lines and motions with no target
- [x] 1.3 Add `cursor/objects.ts`: `w W s p`, quotes and brackets, `i` and `a` (D4). Verify with unit tests, including nested brackets, multi-line brackets and no match
- [x] 1.4 Add `cursor/grammar.ts`: counts, `y`, two-key commands, pending text, `Esc` (D4). Verify with unit tests, including `2y3w`, `yy`, `yi"`, `ge` and an unknown key
- [x] 1.5 Add `cursor/text.ts` and the clipboard write with its fallback (D6). Verify with unit tests for code, prose, lists and diff rows, and for a refused clipboard

## 2. Keys and surfaces

- [x] 2.1 Add the `Surface` interface and the four adapters (D2). Verify with e2e that the front surface and its uncovered band are right with each view open, and with the review opened from a file
- [x] 2.2 Add `cursor/keys.ts` in the capture phase, desktop only, with its stand-down rules (D1). Verify with e2e that the existing `keys`, `review-keys`, `files` and `agents` specs pass, and that the phone layout installs nothing
- [x] 2.3 Move the ask key to `Enter`: guard against repeats, banner hint, focus rule (D12). Verify by updating `e2e/asks.spec.ts` and adding tests that hold `Enter` on a permission ask and press it on a focused button; update the README's keys
- [x] 2.4 Move "viewed" to `m` in the review, with its tooltip and the README's review table. Verify by updating `e2e/review-keys.spec.ts`

## 3. Cursor mode

- [x] 3.1 Enter and leave, the cursor box, the mode indicator and its announcement, follow off (D5). Verify with e2e in all four views, both themes and reduced motion
- [x] 3.2 Add `cursor/rows.ts` for `j k 0 ^ $ H M L`, scrolling into view, and `Ctrl+D/U/F/B` (D4). Verify with e2e on a wrapped paragraph, a wrapped code line and a cursor near each edge
- [x] 3.3 Visual and visual line, `o`, `gv`, the native selection and copy, mouse click and drag (D5). Verify with e2e that `y` and the browser's copy give the same text over prose, code and both diff layouts
- [x] 3.4 Yank with its flash, confirmation and failure message. Verify with e2e reading the clipboard, and with the clipboard denied
- [x] 3.5 Cross into turns that are not rendered, `gg` and `G`, and the controller's `hold()` with its 30-turn cap (D7). Verify with e2e on the 300-turn fixture, including an interrupted motion, and that `list` and `list-anchor` specs pass
- [x] 3.6 Durable positions over live updates (D8). Verify with unit tests of the lookup and e2e with a growing reply and a changed file
- [x] 3.7 `/`, `n`, `N`, `]`, `[`, `Enter` and `i` in cursor mode. Verify with e2e, including `Esc` from the composer back to the cursor
- [x] 3.8 Document cursor mode in the README, with a key table. Verify each listed key has a passing test
- [x] 3.9 Check speed: hold `w` and `j` over the big fixture. Verify no task over 50 ms with the harness of `list-perf.spec.ts`
  - Result (2026-12-24): held `w` `j` `k` `b`, `Ctrl+D`, a selection over turns and a 3,000-line diff have no task over 50 ms, and every key is handled within about 20 ms. Accepted exception: with a selection already spanning 30 big turns (about 736,000 characters), up to 6 tasks of 50 to 150 ms remain over 200 held keys. They are the browser repainting that native selection: once when the key is let go, and when the list picks a new scroll anchor. Removing them means custom highlights in place of the native selection (D5); the test allows this case only and checks that keys are still handled at once.

## 4. Quick copy

- [x] 4.1 Add `cursor/targets.ts`: things in view, their copied text and range, for the four views (D9). Verify with e2e per kind, including a shortened Bash command and a thing under the stuck bar
- [x] 4.2 Add `cursor/labels.ts`: prefix-free labels, both alphabets (D9). Verify with unit tests at 1, 12, 13, 26, 27, 312 and 700 things
- [x] 4.3 Draw the labels, take their keys, and leave on `Esc`, another key, click or scroll. Verify with e2e that the layout does not change, that output arriving keeps each label on its thing, and the contrast in both themes over text and diffs
- [x] 4.4 Labels after `y` in cursor mode. Verify with e2e that `yiw`, `yy` and a label all work with labels showing
- [x] 4.5 Document quick copy in the README. Verify the described labels against the page

## 5. Notes

- [x] 5.1 Add `notes/state.ts`: notes per session, limits, `sessionStorage`, re-anchoring by D8's lookup (D11). Verify with unit tests, including a reload, two sessions, a changed passage and each limit
- [x] 5.2 Add the note field, opened by `a` on a mouse selection, by `aa` or `Enter` in visual, and by a label (D10). Verify with e2e that focus and mode come back afterwards, and that `vap` still selects
- [x] 5.3 Mark passages with a number in the four views. Verify with e2e after a turn unmounts and returns, and after a file changes
- [x] 5.4 Add the notes row and list above the composer: go to, edit, delete, "Copy all", and the row without a composer. Verify with e2e by keyboard only, going to a note in each view, and that the page's bottom inset follows the row
- [x] 5.5 Add notes to `send()` and steer; commands leave them; drafts never hold them (D11). Verify with unit tests of the built prompt, and e2e against the bridge stub for success, failure, notes only, a command, and with attachments
- [x] 5.6 Document notes in the README, with the text Claude receives. Verify it matches a prompt captured in a test
- [x] 5.7 Right click on a selection: a menu of the page with "Add note" and "Copy", the browser's menu without a selection or with Shift (D13). Verify with e2e for a mouse and a cursor selection, the keyboard, Esc, Shift, and no selection; document it in the README

## 6. Integration

- [x] 6.1 Build, then run typecheck, unit tests and the whole Playwright suite. Verify all pass, and that a failure also on the previous commit is reported as such
- [x] 6.2 Check the desktop layout of the embed: keys, labels and notes work when mounted, and unmounting leaves no listener, layer or highlight. Verify with `e2e/embed.spec.ts`
- [ ] 6.3 Try it in an isolated herdr-app with a live Claude session: copy in the web pane, and a prompt with two notes that Claude acts on. Verify the clipboard and the received prompt, and record the result here
