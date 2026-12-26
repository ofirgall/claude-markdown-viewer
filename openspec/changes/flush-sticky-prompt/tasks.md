# Tasks

## 1. Prompt box

- [x] 1.1 Remove the last block's bottom margin inside `.user-prompt` (D6). Verify with new cases in `e2e/sticky.spec.ts` that the space above and below the text is equal (within 2px) for a one-word prompt, three paragraphs, a prompt ending in a list and one ending in a code block, and that the "Read more" tests still pass

## 2. Flush stuck prompt

- [x] 2.1 Add `--bar-top` in `list/controller.ts` and `barTop()` in `viewport.ts`, drop `BAR_GAP`, and clear the variable in `src/web/embed/index.tsx` (D1). Verify with `e2e/embed.spec.ts` that unmounting leaves no `--bar-top` behind
- [x] 2.2 Position and restyle `.sticky-prompt` from `--bar-top` (D1, D4). Verify in `e2e/header.spec.ts` (collapsed) that the bar's top is 0, that the element at the top edge beside the handle is not reply text, and that hovering the top edge opens the header without scrolling; and in `e2e/sticky.spec.ts` (pinned) that the bar's top equals the header's bottom within 1px. Cover pressing `H` while a prompt is stuck
- [x] 2.3 Measure the stuck line, current-turn line, turn start and covered checks from the bar's top (D2), and update the bar arithmetic in `e2e/keys.spec.ts` and `e2e/sticky.spec.ts`. Verify that the keys, search, cursor, notes and list-anchor specs pass, and add a collapsed-header case to `e2e/header.spec.ts` for `l`, `Space` and clicking the stuck prompt
- [x] 2.4 Change the turn's bottom padding (D3). Verify with e2e, collapsed and pinned, that at a turn's start the previous bar's bottom edge is at or above the top line, and that the next prompt still pushes the bar out without overlapping
- [x] 2.5 Stick table headers under the bar (D5). Verify with e2e, collapsed and pinned, that a long table's header row starts at the bar's bottom edge within 1px

## 3. Integration

- [x] 3.1 Run `npm run build`, `npm run typecheck`, `npm test` and `npm run e2e` (Chromium and WebKit). Verify that all pass, that any failure also present on the previous commit is reported as such, and that the rebuilt `dist/` is part of the change
- [x] 3.2 Take screenshots of a stuck two-line prompt and a one-word prompt in dark and light themes, with the header collapsed and pinned on the desktop, and on the phone layout, whose header is always open. Verify against the two reported screenshots that the gap and the empty line are gone and that the handle does not cover text
