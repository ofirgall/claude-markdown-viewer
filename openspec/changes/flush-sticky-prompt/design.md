# Design

## Context

See proposal.md for the motivation. Both causes were confirmed in Chromium with a temporary probe test, since removed.

**The gap.** `.sticky-prompt` has `top: calc(var(--header-h) + 8px)`. The collapsed header is a transparent strip 10px tall, so the bar starts 18px down and text shows through all 18px. With the header pinned the gap is the 8px. The same sum is repeated in `viewport.ts` (`BAR_GAP`, `barBottom()`), which keys, search, notes, review and the text cursor use to find the first uncovered line.

**The empty lane.** Rendered Markdown wraps each block in `.md-block{display:contents}`. The rule `.user-prompt .md>:last-child{margin-bottom:0}` therefore hits the wrapper, where a margin does nothing, and the paragraph inside keeps its `1em`. Zeroing the inner margin took a one-line prompt's box from 64px to 48px. `.ag-task` already has the correct selector.

**Found on the way.**
- `.md th` sticks at a fixed 57.6px because nothing on this page sets `--sticky-top`. With the header pinned that is behind the bar (58.6px to 105px). With a flush bar and a collapsed header it would leave an 11px gap.
- A turn at its start leaves the previous turn's stuck bar about 5px below the header's edge, because `.turn` ends only 1.6px after its bar and the start gap is 6px.

## Goals / Non-Goals

**Goals:**
- One definition of "where the stuck bar starts", used by both the CSS and the TypeScript.

**Non-Goals:**
- Changing the header's collapse, hover or pin behaviour, or its 10px hover strip.
- Moving the side panels, the review and the agent view, which start at `--header-h`.
- Changing the spacing between Claude's messages. `.assistant-msg .md>:last-child` has the same ineffective selector, but fixing it would tighten every reply, which was not asked for.
- The older `web/` page.

## Decisions

**D1. A separate top line, `--bar-top`.** It is `0px` while the header is collapsed and the header's height while it is pinned. The list controller sets it next to `--header-h` in the header's ResizeObserver, which already fires when the header is pinned or collapsed, and once directly when the list starts, because the first scroll to a turn happens before the observer's first report. `viewport.ts` exports a matching `barTop()`, `barBottom()` becomes `barTop() + stickyH()`, and `BAR_GAP` goes away. The embed removes the variable on unmount, as it does for `--header-h`.
- *Alternative: make the collapsed header 0px tall.* It would also move the panels, review and agent view, and break code that treats a zero height as "not measured".
- *Alternative: give the strip a solid background.* That hides the text but leaves an empty band above the prompt, which is still a gap.

**D2. Everything about the stuck position is measured from `--bar-top`.** This covers the stuck and current-turn lines, `alignTo` and `scroll-margin-top` for a turn's start, the "already at the start" checks in `keys.ts` and `search/state.ts`, and the cursor's "covered by the bar" check in `surface.ts`. Uses of `headerH()` for areas without a stuck bar stay.

With the header pinned, `--bar-top` equals the header's height, so a turn's start stays where it is today. With it collapsed, a turn starts 6px from the screen's top instead of 16px.

**D3. The previous bar is hidden by the turn's bottom padding.** `.turn` goes from `3rem` to `calc(var(--sticky-h) + .5rem)`, so the previous bar ends 8px above the next turn, more than the 6px start gap. This adds 6.4px between turns, less than the 16px each prompt loses. A start gap of 0 was rejected because the prompt would touch the pinned header. The bar's shadow reaches further than that, so only the turn being read (the section's `reading` class, set with the current turn) casts one.

**D4. The bar's look.** It has square top corners, no top border and rounded bottom corners, so it reads as attached to the edge. It keeps the prompt column's width, height and shadow. The header stays above it (z-index 10 over 6), so the handle draws on top of the bar. The handle ends at 6px and two lines of prompt text start at about 6.6px, so they do not overlap.

**D5. Table headers.** Inside a turn, `.md th` sticks at `--bar-top + --sticky-h`. The default in `markdown.css` stays for other pages.

**D6. The prompt's last margin.** Add `.user-prompt .md-block:last-child>:last-child{margin-bottom:0}`, as `.ag-task` does. This also covers notice prompts, "Read more" and attachment tiles, which keep their own spacing.

## Risks / Trade-offs

- [The top 10px of the bar opens the header instead of jumping to the turn's start] → The remaining 36px stay clickable, and the strip already behaves this way today.
- [Most e2e specs pin the header, so collapsed-mode errors could go unnoticed] → `header.spec.ts` runs collapsed; the new geometry checks go there as well as in `sticky.spec.ts`.
- [Heights cached in the browser are 10px or so off after the upgrade] → They are only stand-ins; the list measures each turn when it mounts and corrects the scroll position.
- [`cursor-copy-annotate` is still open and also touches `conversation-view`] → Its delta changes other requirements, so the two archive in either order.
