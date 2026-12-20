# Review notes: isolated live check (task 9.2)

Recorded 2026-12-20 on Claude Code 2.1.353 against the built `dist/` of this repo (scratch daemon reports 1.3.0).
Screenshots and the terminal line: `/private/tmp/claude-501/s/059002734234/scratchpad/ss-live/shots/` (scratchpad, not in the repo; copy what you want to keep).
No source, hook or tasks.md file was changed. The account email is written `<email>` below.

## Setup (what was isolated)

- Scratch root `/private/tmp/claude-501/s/059002734234/scratchpad/ss-live/`: `MDP_RUN_DIR=run`, `MDP_SESSIONS_DIR=sessions`, `AGENTS_BRIDGE_DIR=bridge` (empty; no bridge was started, and `~/.local/bin` was left off `PATH`, so the phone composer shows its controls with no field, as expected without a bridge). `bin/mdp` runs this repo's `dist/mdp.mjs`.
- **Ledger:** `cfg/statusline-usage.json` is a `cp -p` of the real ledger `~/.claude-swap-backup/sessions/<account>/statusline-usage.json` (the config dir in use; `~/.claude/statusline-usage.json` also exists but is the other account's). Before anything ran, the real ledger was mtime `1797765596` (13:19:56), 22581 bytes, sha256 `c1b2fb5c…f743`.
- **Claude session:** interactive, in `tmux -L sslive`, started with `env -i` and an explicit env: `CLAUDE_CONFIG_DIR=<real config dir>` (for auth), `DISABLE_AUTOUPDATER=1`, `MDP_RUN_DIR`, `MDP_SESSIONS_DIR`, `AGENTS_BRIDGE_DIR`, `MDP_STATUS_LEDGER=<scratch>/cfg/statusline-usage.json`, `COLORTERM=truecolor`; flags `--setting-sources project,local --plugin-dir <repo>`. So the user's settings (and their `statusLine`, which writes the real ledger) did not load.
- **Project settings** (`work/.claude/settings.json`) copy the user's figures-relevant keys, so the check runs on their real configuration: `model: opus`, `effortLevel: high`, `alwaysThinkingEnabled: true`, `autoCompactEnabled: true`, `modelSettings["claude-opus-5-5"].autoCompactWindow: 1000000`. Plus `statusLine` → `bin/statusline-wrap.sh`.
- **Terminal status line:** `statusline-wrap.sh` saves each payload Claude Code pipes it (`payloads/*.json`) and runs `bin/statusline-scratch.sh`, a copy of `~/.claude/statusline-command.sh` whose only change is `config_dir="<scratch>/cfg"` (the diff is that one line), with `CLAUDE_CONFIG_DIR` and `HOME` also set to the scratch cfg. `cfg/.claude.json` holds only `oauthAccount.emailAddress`. So the script and the daemon both wrote the same scratch ledger copy, the two-writer case D3 describes.
- **Verified before any prompt:** `ps eww` on the claude process (pid 51379) and on the daemon the mod started (pid 52301, `--run-dir <scratch>/run`) both showed `MDP_STATUS_LEDGER=<scratch>/cfg/statusline-usage.json` and the scratch `MDP_RUN_DIR`, `MDP_SESSIONS_DIR`, `AGENTS_BRIDGE_DIR`. The user's daemon (pid 87236) and agents-bridge (pid 72902, started Dec 18) were pre-existing and untouched.
- **Browser:** headless Chromium (Playwright from this repo) on the scratch daemon's `/s/<id>`: desktop 1400×950; phone 375×812 with `?layout=phone`, `isMobile`, `hasTouch`, DPR 3, iPhone UA.

Session `79cdfe39-…`, on `claude-opus-5-5`. Turn 1: "explain TCP slow start and congestion avoidance (no tools)". Turn 2: "compare CUBIC and BBR with a short table (no tools)". Both answered with no tool calls.

## Comparison after turn 2

Terminal payload (last one, 13:22:58): `context_window.total_input_tokens` 38601, `context_window_size` 1000000, `five_hour` 4 % (resets 1797781800), `seven_day` 68 % (resets 1798020000), `effort.level` high, `thinking.enabled` true, `fast_mode` false, `cost.total_cost_usd` 0.2017.

Terminal line (`shots/terminal-line.txt`): `Opus 5.5 Thinking High 1M  ▎░░░░░░░░░ 3% | S:4%(0.1) | W:68%(0.0) | <email>`

Served `status` (index): tokens 38601, window 1000000, compact `{window 1000000, threshold 967000, enabled}`, fill 3.99, five_hour 4 % share 0.0959, seven_day 68 % share 0.0160, cost 0.2017, effort high, thinking true.

| Figure | Terminal | Desktop strip (1400 px) | Phone strip (375 px) / sheet | Match |
|---|---|---|---|---|
| Model label | `Opus 5.5 Thinking High 1M` | `Opus 5.5 · Thinking · High · 1M` | strip `Opus 5.5 High` (Thinking and window tag not in the phone row, by design); sheet `Opus 5.5 · Thinking · High · 1M` | yes |
| Context % | `3%` (38601 × 100 / 967000, integer) | `3%`, title "39K of 967K tokens; compacts at 967K" | `3%` | yes (exact) |
| Auto-compact window | `1M` tag (per-model 1M from project settings) | `1M`; details "compacts at 967K · window 1M" | sheet the same | yes |
| 5-hour limit | `S:4%` | `5h 4%` | `5h 4%` | yes |
| 5-hour share | `(0.1)` | `· 0.1% here` | not in the phone row (by design, U5); sheet "This session 0.1%"; strip `aria-label` "this session 0.1%" | yes |
| Weekly limit | `W:68%` | `wk 68%` | `wk 68%` | yes |
| Weekly share | `(0.0)` | `· 0.0% here` | sheet "This session 0.0%" | yes |
| Email | `<email>` | `<email>` (last part) | sheet only (by design, U11) | yes |
| Cost | not shown (ledger path) | details `≈ $0.20` | sheet `≈ $0.20` | n/a |

Both shares come from the same ledger entry: `cs = cw = 0.2017`, `rate.s.r = 0.47565`, `rate.w.r = 0.07925` → 0.0959 and 0.0160, which the script prints with `%.1f` and the page with one decimal under 10. The strip fit in one row with no horizontal scroll in both layouts (`scrollWidth` = viewport width); the strip is 26 px on the desktop and 32 px on the phone, directly above the composer.

The same agreement held after turn 1 (terminal `3% | S:4%(0.1) | W:68%(0.0)`).

## Bugs and notes

No mismatch between the page and the terminal after a turn. Minor notes:

1. **Before the first request the page's model label has no effort tag (minor).** At session start, before any prompt, the terminal showed `Opus 5.5 Thinking High 1M` (the payload's `effort.level` comes from the settings), while the served status had no `effort` (it was `{model, thinking, context:{window}, compact, limits, cost, email}`), so the strip read `Opus 5.5 · Thinking · 1M` until the first `turn.step`. This follows D1 ("effort: latest main-loop `turn.step` `e.effort`"), but the two displays disagree until then. Suggested fix: before the first step, fall back to the configured effort (an `effort` row in `$.config.list()` if the engine has one, else the merged `$.settings.read()` `effortLevel`), the same way thinking and fast fall back, and let the first `turn.step` replace it.
2. **The desktop model label's `title` leaves out Thinking and the window** ("Opus 5.5 · High — model of the last request (claude-opus-5-5)") while the label shows `Thinking` and `1M`. Cosmetic; the details' Model row has all four.
3. Not a bug: the payload's own `used_percentage` was 4 (tokens against the 1M model window, rounded); both displays show 3 against the 967K auto-compact point, as designed.
4. Not checked live: the share when it is "unknown" (`rate` null), a countdown at ≥ 80 %, the muted/"as of" state, and the herdr-app phone embed (the phone layout was checked on the daemon's own page with `?layout=phone`, in Chromium emulation, not on a real iPhone).

## Screenshots and output

In `/private/tmp/claude-501/s/059002734234/scratchpad/ss-live/shots/`:
- `t2-desktop-1400.png`, `t2-desktop-strip.png`, `t2-desktop-details.png` (desktop page, strip, details popover)
- `t2-phone-375.png`, `t2-phone-strip.png`, `t2-phone-sheet.png` (phone layout, strip, details sheet)
- `terminal-line.png` (the script's ANSI output rendered), `terminal-line.txt` / `terminal-line-ansi.txt` (plain and raw), `terminal-pane.txt` (the tmux pane)
- Every payload and the script's output for it: `../payloads/`

## Safety checks and teardown

- **Scratch ledger parses:** `jq -e 'type=="object" and (.sessions|type=="object")'` → true; 151 sessions (150 copied + this one), this session `cost = cs = cw = 0.2017`.
- **Real ledger unchanged:** after the check, mtime `1797765596`, 22581 bytes, sha256 `c1b2fb5c…f743`, identical to the baseline; no `.lock` left; the scratch session id does not occur in it.
- Teardown: `/exit` in the session, `tmux -L sslive kill-server`, scratch daemon (pid 52301) killed. No process references `ss-live` or `sslive`; `tmux -L sslive ls` reports no server. Only the user's daemon (pid 87236) remains.
- `readlink ~/.local/bin/claude` = `…/versions/2.1.353` before and after. The user's `~/.claude/markdown-preview/run/daemon.json` hash and mtime unchanged; `~/.claude/markdown-preview/sessions` still 290 entries. `git -C ~/dotfiles status --short` empty before and after, and the `settings.json` checksum unchanged.
- Left behind on purpose: the scratch directory (screenshots, payloads, scripts, logs), the session's transcript and the trust entry for `ss-live/work` in the real config dir (the session ran with that config dir for auth).

## Follow-up fixes after the live check

- Effort before the first request: the mod now falls back to `modelSettings[<model>].effortLevel ?? effortLevel` from the merged settings (`configuredEffort` in `hooks/status.ts`, unit-tested), so the strip shows "High" from the start like the terminal line.
- The desktop model label's tooltip now lists every tag (Thinking, Fast, effort, window).
