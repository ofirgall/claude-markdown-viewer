# Design

## Context

See proposal.md for the motivation. What shapes the approach:

- `src/web/conversation/complete/state.ts` hardcodes two kinds, `command` and `file`, in the trigger, the rows, the open rule, `choose` and the announcement. `CompleteList.tsx` branches on the same kinds.
- Commands are already a cached catalogue matched in the page (ETag, 30 s). Files are matched in the daemon, one request per typing pause, because the index holds up to 100,000 paths.
- On the phone, every request goes from the embed's transport to herdr-app's host, then to the daemon, over ssh when Claude runs on another machine. The host (`herdr-app/mobile-web/host/src/mdp/proxy.ts`, `allow()`) forwards a fixed list of routes and answers 404 to the rest.
- `store.turnText()` already gives a turn's prompts, replies and code as text, from memory for the live turn and from a cached file for a sealed one.

## Goals / Non-Goals

**Goals:**
- One shape for a completion source, so a later one (calc, herdr words) adds a file and not a branch in five places.
- Word suggestions whose speed does not depend on the connection.

**Non-Goals:**
- A public plugin API for sources.
- Mixing sources in one list. The word at the caret picks exactly one source, so Koala's cross-source priorities have no counterpart.
- Reusing KoalaVim's Lua sources or blink's matcher. They depend on Neovim; only their behaviour is ported.

## Decisions

### D1. A source interface, chosen by the trigger

`completionAt(text, caret)` adds the kinds `skill` and `word` after what `trigger()` finds. Each kind maps to a source:

```ts
interface Source {
  kind: 'command' | 'file' | 'skill' | 'word'
  passive: boolean                       // nothing highlighted at open
  query(w: Trigger, opening: boolean): void   // load or ask; may do nothing
  rows(w: Trigger): Row[]
  open(w: Trigger): boolean              // files show "No files match"; the others need a row
  insert(text: string, w: Trigger, row: Row): Edit
  cancel(): void
  reset(): void
}
```

`state.ts` keeps the current word, the highlight and the Esc rule, and calls the source. `command` and `file` move behind it first with no change in behaviour, and the existing tests must pass unedited.

The trigger order is: leading command, open quoted mention, mention, skill, word. A skill word is `/` after whitespace followed by no second `/`, which keeps `/usr/lo` out. A word is the longest run matching `[\p{L}\p{N}_$][\p{L}\p{N}_$./-]*` that ends at the caret, with at least three characters and no word character after the caret.

### D2. Words are a catalogue, not a query

`GET /api/s/<id>/words` answers `{rev, words}` with an ETag and `reply()`'s compression. The page matches locally, as it does for commands.

*Alternative: `words?q=` like `paths`.* Simpler in the page, but each typing pause would cost a phone → host → ssh → daemon round trip, for a list that opens during ordinary typing. The 5,000-word cap makes sending the whole list reasonable.

*Alternative: extract words in the page from loaded turns.* It needs no route or host change, but the page loads turns lazily, so older identifiers would be missing without a visible reason.

### D3. Extraction in the daemon

`src/daemon/words.ts` has a pure `wordsOf(turn)` plus a small cache. It reads the raw turn, not `TurnText`: that text has lost its backticks, and the hyphen rule needs the inline code spans.
- Walk turns from the newest back, adding unseen words, and stop at 5,000. The cap therefore also bounds the first read of a long session.
- Keep a sealed turn's words in memory by `<session>/<n>.<rev>`, in a bounded LRU. The live turn is computed on request.
- `rev` is a hash of the words, so a change that adds no word is still a 304.

"In code" for the hyphen rule means a fenced block or an inline code span in a reply or prompt.

Some prompts were not written by the person: a finished agent's notice, a teammate's message, and what a `!` or local slash command printed. They arrive as user messages and are left out. The last loses its tags when the prompt is cleaned, so the turn carries `localOutput`; turns stored before this change have no such mark.

Tool input and output are left out. They are mostly noise, and they are where secrets are likeliest. The page can already open them, so this limits what surfaces unasked, not what is reachable. `guard()` protects the route as it does `draft`.

### D4. A 404 is the capability signal

The page does not check the protocol minor. An older daemon and a host that does not forward the route both answer 404, and only the second is invisible in the protocol number. After a 404 the page does not ask again until it is remounted; after a 503 or a network error it waits 30 seconds and keeps the words it has.

### D5. Passive lists: only Tab enters

Word and skill lists open while the reader is writing, so they must not take keys. The highlight is `-1` at open. Tab moves to row 0; from then on Tab, Shift+Tab and the arrows move it and Enter chooses.

The arrows do not enter the list, because in a multi-line prompt they move the caret. Koala's prompt editor also uses Tab and Ctrl+N/P, not arrows. Pointer hover gets its own visual style in a passive list and does not set the highlight, otherwise a resting mouse would turn Enter into a choice.

*Cost:* Tab does not leave the composer while a passive list is open. Esc closes the list first, as today.

### D6. Chips on the phone

`WordChips.tsx` renders the word source's rows in the phone layout, placed over the conversation like the list and with the same pointer handling that keeps the field focused. `CompleteList` keeps handling `/`, `@` and skills. The row is exposed as the field's listbox, so the accessibility rules are unchanged.

The row's horizontal drag must not reach the conversation's turn swipe; the attachment tray already solves this and is the pattern to follow.

### D7. Choosing while the keyboard composes

Android keyboards usually keep the current word in composition, so hiding suggestions during composition would mean never showing them there. Chips therefore show from the field's value, composing or not. On a tap during composition, the edit is computed from the value at that moment and applied through `setTextAt`; if the browser then delivers a late composition update that restores the old text, the edit is applied once more on `compositionend`.

How real keyboards behave here is not verified. Task 5.1 tests it on devices, after the chips are built (the user's choice), and records the result here; the handling is therefore one small module that can be replaced.

### D8. Files narrow in the page

When the query extends the one the shown rows answer, filter those rows with the subsequence rule until the new answer arrives. If none survives, keep the old rows: they may be only the top 50, so an empty list would claim "no match" too early. When the answer arrives, the highlight follows its row by path, but only if the reader moved it there: an untouched highlight stays on the first row, or Enter would choose what was best for an older query.

## Risks / Trade-offs

- [Suggestions distract while writing prose] → Identifier shapes only, three characters, nothing on no match. If it still annoys, an off switch is a small follow-up.
- [The identifier rule misses plain names such as `store`] → Accepted: letting ordinary words in would open the list on most words.
- [A secret pasted into a prompt can be suggested] → It is already shown in the conversation on every device that can open the page. Words over 80 characters, hashes and UUIDs are dropped.
- [A tap during composition duplicates letters on some keyboard] → D7 and the device check.
- [Matching 5,000 words per keystroke on a slow phone] → Simple string checks; task 3.1 sets a budget of 4 ms on the development machine.

## Migration Plan

1. Ship the viewer. Desktop gets everything. Phones with an old host get a 404 and no words.
2. Add the route to herdr-app's host and rebuild the phone app with the new embed.

The order does not matter, and either side can be rolled back alone. Nothing is stored.
