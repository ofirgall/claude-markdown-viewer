# Design

## Context

See proposal.md for the motivation. What shapes the approach:

- **Four views, four keymaps.** `keys.ts` (conversation), `review/keys.ts`, and inline handlers in `FileView.tsx` and `agents/AgentView.tsx`. Each is a bubbling `keydown` listener on `window` with its own yield checks. The conversation scrolls the window; the other three scroll their own box.
- **Turns are virtual.** `list/controller.ts` mounts a turn within 2 screens of the view and unmounts it past 4. Text of other turns is not in the DOM.
- **Blocks are replaced, not patched.** A live turn re-renders its Markdown into keyed `.md-block` wrappers. Unchanged blocks keep their nodes; a changed one gets new nodes. A diff swaps highlighted HTML into its cells after it is built.
- **The list has its own opinion on scrolling.** Moves must go through `userScroll()`, or follow mode and the scroll anchor treat them as layout drift.
- **Precedents to reuse:** search paints with the CSS Custom Highlight API and skips non-text parts (`search/matches.ts`); `DiffBody.tsx` already copies code cells only; attachments keep a `sessionStorage` copy across a reload.
- **An ask form submits on `Enter`** (`asks/forms.tsx`) and does not look at `e.repeat`.

## Goals / Non-Goals

**Goals:**
- One implementation of cursor, labels and notes for the four views, with each view supplying a small adapter.
- Vim semantics in pure functions over strings, testable without a DOM.
- No change to the rendered Markdown or diff DOM.

**Non-Goals:**
- A vim emulator: no editing, registers, macros, marks, ex commands, `.` or blockwise selection. Blockwise has no clear meaning in proportional text.
- Vim keys in the composer.
- The phone layout and the standalone document page.
- Sharing notes between tabs or devices, or storing them in the daemon.

## Decisions

### D1. One key owner, in the capture phase

`cursor/keys.ts` installs one `keydown` listener on `window` in the capture phase, on the desktop layout only. It stands down for text fields, `isComposing`, a full-screen diagram or attachment, an ask form, a control picker and the stop confirmation, as the existing keymaps do. Otherwise:

| State | It takes |
| --- | --- |
| page | `v`, `y`, `a` |
| labels | every key without a modifier |
| cursor, visual | every key without a modifier, `Ctrl+D/U/F/B`, `Esc` |
| note field | nothing (it is a text field); the field handles its own |

A key it takes is stopped with `preventDefault` and `stopImmediatePropagation`, so the four keymaps need no new branches. Two edits remain in them: `a` → `Enter` for asks, `v` → `m` in the review.

The list controller's passive `keydown` listener reads scroll intent. A taken key never reaches it, so every scroll made here calls `userScroll()` first.

*Alternative: a `cursorOn()` check in each keymap.* It is how the overlays work today, but it is four places to forget, and two of them handle `Esc`.

### D2. A surface per view

```ts
interface Surface {
  id: 'conversation' | 'review' | 'file' | 'agent'
  root(): HTMLElement              // where text and targets are looked for
  band(): { top: number; bottom: number }   // the uncovered part of the screen
  scrollBy(dy: number): void       // conversation: userScroll() + window; others: their box
  extend?(dir: 1 | -1): Promise<boolean>    // render the neighbour (a turn; a collapsed file is skipped)
  ends?(which: 'first' | 'last'): Promise<void>
  step?(dir: 1 | -1): Promise<Element | null>  // ] and [
  place(at: Pos): Place            // where a note is, D9
}
```

The front view is the surface, in the order the keymaps already use: review, agent, file, conversation. Opening or closing a view ends cursor mode and labels.

### D3. Text model: lines read from the DOM on demand

`cursor/buffer.ts` turns a surface's mounted DOM into **text lines**. A text line is one block of prose (paragraph, heading, list item's own text, table row), one source line of a `pre`, one tool call's line, or one diff code cell. Each keeps its text and the text nodes behind it, so `{line, col}` converts to `{node, offset}` and back.

- The walk skips what `search/matches.ts` skips, plus `[hidden]`, `sr-only`, closed `<details>` bodies and text below a collapsed prompt's cut. The shared part of the skip list moves to one constant.
- Lines are built per container (turn section, file section, document) and cached. One `MutationObserver` on the root drops the containers that changed.
- `content-visibility: auto` hides layout, not nodes, so offscreen text still reads. Only geometry needs the block to be rendered, and it is asked for after scrolling there.
- `col` counts UTF-16 units but moves by grapheme (`Intl.Segmenter`), so an emoji is one step.

*Alternative: `Selection.modify()`.* It gives character, word and line moves for free, but its word rules differ between browsers and from vim's, it walks into buttons and line numbers, and it has no `f`, `%` or text objects.

*Alternative: a hidden read-only editor (CodeMirror with vim) over the text.* Real vim, but it is a large dependency and shows source, not the rendered page being read.

### D4. Vim grammar as pure code

- `cursor/motions.ts` and `cursor/objects.ts` are functions of `(Lines, Pos, count)`, where `Lines` is `{count, text(i), blank-between(i)}`.
- `cursor/grammar.ts` is a state machine: count, optional `y`, count, motion or object. It returns `pending`, `command` or `none`, and the pending text feeds the indicator.
- Paragraph motions treat a change of block as a blank line. Inside code, only empty source lines count.
- Brackets and quotes match within a container: a code block, a paragraph, a diff hunk's side. Quotes match within a line, as in vim.

Row motions (`j` `k` `0` `^` `$` `H` `M` `L`) need geometry. `cursor/rows.ts` finds rows from `Range.getClientRects()` and keeps vim's wanted column in pixels, since the text is proportional.

`j`/`k` by row and `V`/`yy` by text line is what a vim user gets with `gj`/`gk` mapped. A paragraph is one long line here, so line-wise `j` would jump over it.

### D5. Drawing

- **Cursor:** one absolutely positioned box in the surface's scroller, sized to the character. `aria-hidden`, no pointer events, no blink. It is placed again after a scroll, resize or `onLayout`.
- **Selection:** the native `Selection`, so the browser's copy, screen readers and a mouse drag share one state. A page-level `copy` handler writes D6's text when cursor mode owns the selection. `V` is a native selection widened to whole text lines.
- **Yank flash and note marks:** CSS custom highlights (`cursor-yank`, `note`), as search does. Without that API, the flash falls back to the "Copied" confirmation, and notes keep their number without the tint.

### D6. One function decides the copied text

`cursor/text.ts` reads a range through the text model: rows of code joined with a newline, blocks of prose with a blank line, list items with one newline. `y`, native copy, labels and note quotes all use it. `DiffBody`'s own copy handler stays for selections made outside cursor mode.

The clipboard write is `navigator.clipboard.writeText`, then `document.execCommand('copy')` if that is refused, because the page also runs inside herdr-app's web pane. If both fail the page says so.

### D7. Holding a selection's turns

A selection's ends must stay in the DOM. The list controller gains `hold(from, to)`: turns in the range are not unmounted. It is capped at 30 turns, which bounds the DOM and matches the spec's limit. Clearing the selection releases them to the normal rule.

`extend()` scrolls the neighbour turn into the mount margin and waits for `data-ready`, with the token pattern `steps.ts` uses, so a newer key drops an older motion.

### D8. Staying on the same text

The cursor and the anchor are stored as nodes plus a **durable position**: container key (turn number, file path, document), text-line index, column, and 32 characters of context on each side. After a mutation, if the node is still connected nothing happens. Otherwise the position is looked up by context near the old index. No match: the nearest line, and a selection ends.

Notes use the same lookup, so there is one re-anchoring routine to test.

### D9. Labels

`cursor/targets.ts` lists candidates in the surface's band with, for each, a rect, its text to copy and its range to annotate. A tool call's command comes from its input blob, fetched when the label is picked, because the page shows it shortened.

`cursor/labels.ts` assigns labels in reading order, prefix-free:

- Page: 26 letters, home row first. Two letters only when there are more than 26 things.
- Cursor mode after `y`: first letters come from `c d m o p q r s u v x z`, the letters that cannot follow `y`. That gives 12 one-letter or 312 two-letter labels.
- More things than labels: those furthest from the centre get none.

Labels are drawn in one fixed layer over the view, so the layout cannot change. Overlapping labels are shifted sideways. Each label holds its element: an update that replaces the element removes its label.

### D10. `a` in a visual selection

In vim's visual mode `a` begins a text object (`ap`). Both cannot act on the first key press, and a timeout would make each of them feel broken. So `aa` annotates, and `Enter` does too. `aa` costs only the "argument" object some plugins add, which this change does not have. Outside cursor mode a mouse selection has no text objects, so a single `a` is enough.

### D11. Notes live in the page

`notes/state.ts` holds `{id, place, quote, text, at}` per session, mirrored to `sessionStorage` like ready attachments. The daemon, the draft and the bridge know nothing about them.

`draft.ts send()` builds the prompt:

```
<typed text>

Notes:

1. Turn 12, reply
> the quoted text
The note.

2. src/a.ts, lines 40-44 (working tree)
> const x = 1
Another note.
```

- Quotes are capped at 1,500 characters, middle left out. 50 notes and 80,000 added characters keep a prompt under the 100,000 the daemon keeps for a queued send. The plugin's own cap (`hooks/queue-client.ts`) was 20,000 and is raised to match.
- A `/command` goes as typed, without notes. Attachments block such a send; notes only wait, since nothing would be lost.
- `synced` keeps comparing typed text, so notes never reach the draft.
- A queued send that never enters returns its text to the composer. The notes come back as part of that text, not as notes. Restoring them would mean teaching the queue about notes for a rare case.

*Alternative: insert each note into the draft at once.* The user chose collecting: notes can then be edited, and a shared draft open in an editor does not fill up while they read.

### D12. `Enter` opens an ask

`Enter` opens the form only when nothing focusable that takes `Enter` has the focus. The form then ignores `keydown` for `Enter` until it has seen a `keyup` or a fresh, non-repeat press. Without this, a held key would submit the focused choice, which on a permission ask is an approval.

### D13. Right click on a selection

A page cannot add to the browser's context menu, so a right click on a selection in the front view opens a menu of the page instead: "Add note" (the `annotate` hook, as `a` and `aa`) and "Copy" (D6's text). Without a selection the browser's menu stays, and Shift always gives it, so its own items (search, inspect, spell check) are one key away. The menu is a `role=menu` the cursor's keys already stand down for (D1), and it is drawn in one fixed layer like the labels.

## Risks / Trade-offs

- [Held `Enter` answers a permission ask] → D12's guard, with an e2e test that holds the key.
- [Muscle memory: `a` for asks, `v` for viewed] → The banner names `Enter`, and the README's tables and the Viewed control's tooltip change in the same commit. Neither old key does harm: both now start something `Esc` leaves.
- [`Ctrl+F`, `Ctrl+D`, `Ctrl+U` are browser keys] → Taken only in cursor mode. `Ctrl+W`, `Ctrl+T` and `Ctrl+N` cannot be taken and are not used.
- [Building lines for a big turn is slow] → Built per container and cached, only near the cursor. A perf test holds a motion key over the big fixture with no task over 50 ms.
- [Clipboard access differs in herdr-app's web pane] → Fallback in D6, and a manual check in the pane before release.
- [Marking a note by context can hit a repeated passage] → The stored index breaks ties; the quote sent is always the stored one.
- [The three features are large together] → Task groups land in order, and each group from 3 on is usable alone.

## Migration Plan

No data or protocol change. Release as a minor version, then bump herdr-app's pin as usual for the embed. Rollback is the previous version; notes in `sessionStorage` are ignored by it.
