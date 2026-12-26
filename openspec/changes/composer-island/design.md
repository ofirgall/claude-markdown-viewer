# Design

## Decisions

**D1. One set of elements, two grids.** Folding only changes a class, so the field keeps its caret, draft and listeners. `island.css` holds all of it; the phone never gets the `island` class.

**D2. When it is open.** While the field has the focus or there is something to send (text, attachments, notes). Once open it stays open while the focus is anywhere inside or one of its popovers is up, so a chip does not move away from its picker. It folds only after a pressed pointer is released: folding moves the page, and a click must land on what was pressed.

**D3. `--composer-h` includes the gap under the island.** Everything that stacks on the bottom bars keeps working from the same variable. `--status-h` is unset when the status is in the island.

**D4. Room by class, not by container query.** A query container would become the containing block of the fixed confirmation dialog in some browsers. `isl-s`, `isl-m` and `isl-xl` follow the window's width less the turns panel.

**D5. What drops first.** Limits under 80% (shown only when open and wide), countdowns, then the model's name shrinks. Under 470 px a limit past 80% is a dot on the ring. The bypass label never drops. All figures stay in the details and in the gauge's accessible name.

## Risks / Trade-offs

- [Following the end, the text moves up about 45 px when the island opens] → Accepted: the last line must stay visible.
- [Attach and Send are hidden at rest] → Paste, drop and `i` work at rest, and anything to send opens the island.
