# The ledger step of the user's status line script, vendored verbatim for the reference test in ledger.test.ts
# (session-status task 3.2).
#   Source: ~/.claude/statusline-command.sh (dotfiles: packages/agents/claude/claude/statusline-command.sh),
#           the jq program passed to `jq` under "What this session took of the 5h and weekly limits".
#   Copied: 2026-12-20 (the script's file date: 2026-12-13).
# Run as the script does:
#   jq --arg sid <id> --argjson now <epoch> --argjson cost <usd> --argjson S <5h %> --argjson W <weekly %> \
#      --arg sr_raw <5h reset> --arg wr_raw <weekly reset> -f statusline-ledger.jq <<< "<ledger json or {}>"
# When the script's algorithm changes, copy it here again; the test then shows where the port differs.
# resets_at: epoch seconds, or an ISO time.
def epoch: (tonumber? // (sub("\\.[0-9]+"; "") | fromdateiso8601?) // 0);
def spent($k): [.sessions[] | .[$k] // 0] | add // 0;
# Move limit $k ("s" or "w", spend field $c) to the reading $p / $r.
# Every session reports the numbers from its own latest response, so an
# idle session repeats stale ones: readings only move a window forward.
def step($k; $c; $p; $r; $keep):
  .[$k] as $win
  | if $win == null then
      # First reading: count only what is used from here on.
      .[$k] = {reset: $r, start: $p, last: $p, out: 0, hist: []}
    elif $r > 0 and $r > ($win.reset // 0) + 60 then
      # New window: bank the old one (minus outside use).
      spent($c) as $sp
      | .[$k].hist = ($win.hist + (if $sp > 0 then [{d: ($win.last - $win.start - ($win.out // 0)), c: $sp}] else [] end))[-$keep:]
      | .[$k] += {reset: $r, start: 0, last: $p, out: 0}
      | .sessions |= map_values(.[$c] = 0)
    elif $r > 0 and $r < ($win.reset // 0) - 60 then .
    else .[$k].last = ([$win.last, $p] | max) end;
# Rate learned from past windows only, so this window cannot vouch for itself.
def hist_rate($k):
  ([.[$k].hist[].d] | add // 0) as $d | ([.[$k].hist[].c] | add // 0) as $c
  | if $c >= 5 and $d > 0 then $d / $c else null end;
# Outside use: whatever this window rose beyond what our spend explains,
# less a slack for whole-percent rounding and rate drift. Recomputed each
# reading, not ratcheted, so a session that has not reported its spend
# yet only inflates it until it does.
def outside($k; $c):
  hist_rate($k) as $hr
  | if $hr == null then .[$k].out = 0
    else (($hr * spent($c))) as $exp
      | .[$k].out = ([0, (.[$k].last - .[$k].start) - $exp - 1.5 - 0.25 * $exp] | max)
    end;
def rate($k; $c):
  .[$k] as $win
  | (([$win.hist[].d] | add // 0) + ($win.last - $win.start - ($win.out // 0))) as $d
  | (([$win.hist[].c] | add // 0) + spent($c)) as $sp
  | if $sp >= 0.5 and $d > 0 then {r: ($d / $sp), d: $d} else null end;
(if type == "object" and (.s | type) == "object" then . else {} end)
| .sessions //= {}
| (.sessions[$sid] // {cost: $cost, cs: 0, cw: 0}) as $me
| (if $cost < $me.cost then $cost else $cost - $me.cost end) as $dc
| step("s"; "cs"; $S; ($sr_raw | epoch); 30)
| step("w"; "cw"; $W; ($wr_raw | epoch); 8)
| .sessions[$sid] = (($me + (.sessions[$sid] // {})) | .cost = $cost | .seen = $now
                     | .cs += $dc | .cw += $dc)
| .sessions |= with_entries(select(.value.seen > $now - 8 * 86400))
| outside("s"; "cs") | outside("w"; "cw")
| .rate = {s: rate("s"; "cs"), w: rate("w"; "cw")}
