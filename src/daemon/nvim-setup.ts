// The Lua the composer puts into the person's nvim after their config (composer-nvim D2, D6, D7). A string, because dist is one file.
//
// Defines `_G.__mdp` for nvim-session.ts and returns at once; `mdp_ready` says the buffer is there.
// Notifications: mdp_ready, mdp_mark (a snapshot is complete), mdp_pre (text and cursor while no call can ask for them),
// mdp_leave, mdp_write, mdp_bye (nvim is exiting).

export const SETUP_LUA = String.raw`
local initial = ...
local api, fn = vim.api, vim.fn
local M = {}
_G.__mdp = M
local function note(name, arg) vim.rpcnotify(0, name, arg) end
local function term(s) return api.nvim_replace_termcodes(s, true, true, true) end
local group = api.nvim_create_augroup('mdp_composer', { clear = true })
local function au(events, opts) opts.group = group; api.nvim_create_autocmd(events, opts) end

local WIN = { wrap = true, linebreak = true, number = false, relativenumber = false, signcolumn = 'no', foldcolumn = '0',
  statuscolumn = '', winbar = '', conceallevel = 0, foldenable = false, colorcolumn = '' }
local GLOBAL = { laststatus = 0, showtabline = 0, cmdheight = 0, mouse = 'a', showcmd = true, showcmdloc = 'last', winbar = '' }

-- text ---------------------------------------------------------------------------------------------------------------
local function lines_of() return api.nvim_buf_get_lines(M.buf, 0, -1, false) end
local function text_of() return table.concat(lines_of(), '\n') end
local CHAR = '()([%z\1-\127\194-\253][\128-\191]*)'
local function u16(s) local n = 0; for _, c in s:gmatch(CHAR) do n = n + (#c == 4 and 2 or 1) end; return n end
local function byte_at(s, units)
  local n = 0
  for p, c in s:gmatch(CHAR) do
    if n >= units then return p - 1 end
    n = n + (#c == 4 and 2 or 1)
  end
  return #s
end

-- completion and rendering off ----------------------------------------------------------------------------------------
local function quiet()
  if not api.nvim_buf_is_loaded(M.buf) then return end
  vim.b[M.buf].completion = false
  for k, v in pairs({ complete = '', omnifunc = '', completefunc = '' }) do
    if vim.bo[M.buf][k] ~= v then vim.bo[M.buf][k] = v end
  end
  if fn.exists('+autocomplete') == 1 and api.nvim_get_option_value('autocomplete', { buf = M.buf }) ~= false then
    pcall(api.nvim_set_option_value, 'autocomplete', false, { buf = M.buf })
  end
  if package.loaded.cmp then pcall(api.nvim_buf_call, M.buf, function() require('cmp').setup.buffer({ enabled = false }) end) end
  if package.loaded['render-markdown'] and not M.raw then
    M.raw = pcall(api.nvim_buf_call, M.buf, function() require('render-markdown').buf_disable() end)
  end
end

-- Esc -----------------------------------------------------------------------------------------------------------------
local function default_register()
  local cb = vim.o.clipboard
  return cb:find('unnamedplus') and '+' or cb:find('unnamed') and '*' or '"'
end
local ESC = term('<Esc>')
local mine -- a buffer-local Esc of the person, which ours replaces
local function users_esc()
  if mine then return mine end
  for _, m in ipairs(api.nvim_get_keymap('n')) do if term(m.lhs) == ESC then return m end end
end
-- their mapping under another name, so nvim runs it with its own expr, remap and script rules
local function as_plug(m)
  local d = vim.deepcopy(m)
  d.lhs, d.lhsraw, d.lhsrawalt, d.buffer, d.nowait = '<Plug>(mdp-user)', term('<Plug>(mdp-user)'), nil, 1, 0
  -- a leading Esc in a recursive rhs would be ours again; in normal mode it does nothing anyway
  if d.rhs and d.noremap == 0 and d.expr == 0 then d.rhs = d.rhs:gsub('^<[Ee][Ss][Cc]>', '') end
  api.nvim_buf_call(M.buf, function() fn.mapset('n', false, d) end)
end
local running, clean = false, false
local function esc()
  -- an Esc their mapping sends itself
  if running then return api.nvim_feedkeys(ESC, 'ni', false) end
  local count, register = vim.v.count, vim.v.register
  clean = count == 0 and register == default_register() and fn.reg_recording() == '' and fn.reg_executing() == ''
    and api.nvim_get_current_win() == M.win
  local m = users_esc()
  local keys = ''
  if m and m.rhs ~= '' then
    as_plug(m)
    running = true
    keys = (register ~= default_register() and '"' .. register or '') .. (count > 0 and tostring(count) or '') .. term('<Plug>(mdp-user)')
  end
  api.nvim_feedkeys(keys .. term('<Plug>(mdp-after)'), 'mi', false)
end
function M.after()
  running = false
  if clean and api.nvim_get_mode().mode == 'n' and api.nvim_get_current_win() == M.win then note('mdp_leave') end
  clean = false
end
local function wrap_esc()
  local m = api.nvim_buf_call(M.buf, function() return fn.maparg('<Esc>', 'n', false, true) end)
  if m.buffer == 1 then
    if m.desc == 'mdp-esc' then return end
    mine = m
  end
  vim.keymap.set('n', '<Esc>', esc, { buffer = M.buf, nowait = true, desc = 'mdp-esc' })
end

-- the buffer and its window -------------------------------------------------------------------------------------------
local forcing, asked = false, false
local function force()
  asked = false
  if forcing or not (M.buf and api.nvim_win_is_valid(M.win)) then return end
  forcing = true
  for k, v in pairs(WIN) do
    if api.nvim_get_option_value(k, { win = M.win }) ~= v then api.nvim_set_option_value(k, v, { win = M.win, scope = 'local' }) end
  end
  for k, v in pairs(GLOBAL) do if vim.go[k] ~= v then vim.go[k] = v end end
  quiet()
  forcing = false
end
-- once per burst: a plugin that sets an option back must not make a busy loop
local function force_soon()
  if asked or forcing then return end
  asked = true
  vim.schedule(function() local ok = pcall(force); if not ok then forcing = false end end)
end

local function keys_of_buffer()
  local buf = M.buf
  vim.keymap.set('n', '<Plug>(mdp-after)', '<Cmd>lua __mdp.after()<CR>', { buffer = buf })
  wrap_esc()
  -- :close refuses the last window; these mean quit
  vim.keymap.set('n', '<C-w>c', '<Cmd>quit<CR>', { buffer = buf })
  -- keys that ask for nvim's completion, which is the page's here; with nothing to complete from, <C-n> types itself
  for _, k in ipairs({ '<C-Space>', '<C-n>', '<C-p>', '<C-x>' }) do
    if api.nvim_buf_call(buf, function() return fn.maparg(k, 'i') end) == '' then vim.keymap.set('i', k, '<Nop>', { buffer = buf }) end
  end
end

-- where the cursor and the selection are, without the text
local function place()
  local w = api.nvim_get_current_win() == M.win and M.win or nil
  local c = api.nvim_win_get_cursor(M.win)
  local v = w and fn.getpos('v')
  return { row = c[1] - 1, col = c[2], vrow = v and v[2] - 1 or nil, vcol = v and v[3] - 1 or nil, rec = fn.reg_recording() }
end

local function attach(lines)
  local buf = api.nvim_create_buf(true, false)
  M.buf, M.raw, mine = buf, false, nil
  -- before the name: naming opens a swap file, and two composers would fight over the same one
  vim.bo[buf].swapfile = false
  api.nvim_buf_set_name(buf, 'mdp://prompt')
  vim.bo[buf].buftype = 'acwrite'
  vim.bo[buf].bufhidden = 'hide'
  -- the initial text is not a change to undo
  vim.bo[buf].undolevels = -1
  api.nvim_buf_set_lines(buf, 0, -1, false, lines)
  vim.bo[buf].undolevels = -123456
  api.nvim_win_set_buf(M.win, buf)
  api.nvim_set_current_win(M.win)
  vim.bo[buf].filetype = 'markdown'
  vim.bo[buf].modified = false
  au('BufWriteCmd', { buffer = buf, callback = function() vim.bo[buf].modified = false; note('mdp_write') end })
  au({ 'BufWinEnter', 'WinEnter', 'InsertEnter', 'LspAttach' }, { buffer = buf, callback = function(e)
    if e.event == 'BufWinEnter' then M.raw = false end
    force_soon()
  end })
  -- a key wait answers no calls: the page's text and cursor are told as they change
  -- only what changed, this runs for every key typed. The lines are right in on_lines (on_bytes can come before them,
  -- as with J) and the column in on_bytes.
  api.nvim_buf_attach(buf, false, {
    on_lines = function(_, b, _, first, last, now)
      if b ~= M.buf then return true end
      note('mdp_pre', { rec = fn.reg_recording(), splice = { first, last - first, api.nvim_buf_get_lines(b, first, now, false) } })
    end,
    on_bytes = function(_, b, _, sr, sc, _, _, _, _, er, ec)
      if b ~= M.buf then return true end
      note('mdp_pre', { row = math.min(sr + er, api.nvim_buf_line_count(b) - 1), col = er == 0 and sc + ec or ec, rec = fn.reg_recording() })
    end,
  })
  keys_of_buffer()
  force()
end

local function ensure()
  if not api.nvim_buf_is_valid(M.buf) then
    if not api.nvim_win_is_valid(M.win) then M.win = api.nvim_get_current_win() end
    return attach(M.lines)
  end
  if not api.nvim_buf_is_loaded(M.buf) then
    fn.bufload(M.buf)
    api.nvim_buf_set_lines(M.buf, 0, -1, false, M.lines)
    keys_of_buffer()
  end
  -- the second window of a quit: it takes over, or goes when the quit was refused
  if M.spare then
    if not api.nvim_win_is_valid(M.win) then M.win = M.spare
    elseif api.nvim_win_is_valid(M.spare) then pcall(api.nvim_win_close, M.spare, true) end
    M.spare = nil
  end
  if not api.nvim_win_is_valid(M.win) then
    M.win = fn.win_findbuf(M.buf)[1] or api.nvim_get_current_win()
    api.nvim_win_set_buf(M.win, M.buf)
  elseif api.nvim_win_get_buf(M.win) ~= M.buf then
    api.nvim_win_set_buf(M.win, M.buf)
  end
  wrap_esc()
end

-- calls ---------------------------------------------------------------------------------------------------------------
local alts, alts_at = nil, 0
local function alt_of(mode)
  local seen, out = {}, {}
  for _, list in ipairs({ api.nvim_get_keymap(mode), api.nvim_buf_get_keymap(M.buf, mode) }) do
    for _, m in ipairs(list) do
      local k = m.lhs:match('^<[MA]%-(>)>') or m.lhs:match('^<[MA]%-([^>]+)>')
      -- nvim spells Ctrl letters in capitals
      if k then k = k:gsub('C%-(%u)$', function(c) return 'C-' .. c:lower() end) end
      if k and not seen[k] then seen[k] = true; out[#out + 1] = k end
    end
  end
  table.sort(out)
  return out
end

-- a block's text: all its lines, drawn or not, and whole lines however they wrap
local function block_of()
  if fn.exists('*getregion') == 0 or api.nvim_get_mode().mode ~= '\22' or api.nvim_get_current_win() ~= M.win then return end
  local v, c = fn.getpos('v'), fn.getpos('.')
  if fn.getcurpos()[5] ~= vim.v.maxcol then return table.concat(fn.getregion(v, c, { type = '\22' }), '\n') end
  -- after $ each line goes to its own end: ask for the widest, then take the padding off
  local top, bottom = math.min(v[2], c[2]), math.max(v[2], c[2])
  local lines, width = api.nvim_buf_get_lines(M.buf, top - 1, bottom, false), 1
  for _, l in ipairs(lines) do width = math.max(width, fn.strdisplaywidth(l)) end
  local out = fn.getregion(v, c, { type = '\22' .. width })
  for i, s in ipairs(out) do
    local kept = s:gsub(' +$', '')
    out[i] = kept == '' and '' or kept .. lines[i]:match('[ \t]*$')
  end
  return table.concat(out, '\n')
end

function M.snap(rows, resized)
  ensure()
  force()
  local win = M.win
  local total = api.nvim_win_text_height(win, {}).all
  local info = fn.getwininfo(win)[1]
  local skip = api.nvim_win_call(win, function() return fn.winsaveview().skipcol end)
  -- all of it fits: a scroll from before the grid grew is undone
  if total <= rows and (info.topline > 1 or skip > 0) then
    api.nvim_win_call(win, function() fn.winrestview({ topline = 1, skipcol = 0 }) end)
    info, skip = fn.getwininfo(win)[1], 0
  end
  local function hidden()
    local n = info.topline > 1 and api.nvim_win_text_height(win, { end_row = info.topline - 2 }).all or 0
    return n + math.floor(skip / math.max(1, info.width))
  end
  local above = hidden()
  -- a new height may leave room below the last line: scroll back to fill it
  if resized and total > rows and total - above < rows then
    api.nvim_win_call(win, function() vim.cmd('normal! ' .. (rows - total + above) .. '\25') end)
    info, skip = fn.getwininfo(win)[1], api.nvim_win_call(win, function() return fn.winsaveview().skipcol end)
    above = hidden()
  end
  local now = vim.uv.now()
  if not alts or now - alts_at > 500 then
    alts, alts_at = { normal = alt_of('n'), insert = alt_of('i'), visual = alt_of('x') }, now
  end
  local s = place()
  M.lines = lines_of()
  s.text = text_of()
  s.selected = block_of()
  s.win, s.total, s.above, s.alt = win, total, above, alts
  s.timeout = vim.o.timeout and vim.o.timeoutlen or 0
  vim.cmd('redraw')
  note('mdp_mark')
  return s
end

function M.paste(on)
  if on and not M.saved then
    M.saved = { paste = vim.o.paste, backspace = vim.o.backspace }
    vim.o.paste, vim.o.backspace = true, 'indent,eol,start'
  elseif not on and M.saved then
    local s = M.saved
    M.saved = nil
    vim.o.paste, vim.o.backspace = s.paste, s.backspace
  end
end
au({ 'InsertLeave', 'SafeState' }, { callback = function(e)
  M.paste(false)
  if e.event == 'SafeState' then running = false end
end })

-- characters typed without mappings, abbreviations or indentation; erase is keys before them
function M.type(s, erase)
  local m = api.nvim_get_mode().mode:sub(1, 1)
  local insert = m == 'i' or m == 'R'
  s = s:gsub('\r\n?', '\n'):gsub('%z', ''):gsub('[\1-\8\11-\31\127]', '\22%0'):gsub('\n', '\r')
  if insert then api.nvim_feedkeys(term('<Cmd>lua __mdp.paste(true)<CR>'), 'n', false) end
  if erase and erase ~= '' then api.nvim_feedkeys(term(erase), 'nt', false) end
  api.nvim_feedkeys(s, 'nt', true)
  if insert then api.nvim_feedkeys(term('<Cmd>lua __mdp.paste(false)<CR>'), 'n', false) end
end

function M.replace(from, to, s)
  if api.nvim_get_current_win() ~= M.win then return end
  local lines, c = lines_of(), api.nvim_win_get_cursor(M.win)
  local row, col = c[1], c[2]
  local base = 0
  for i = 1, row - 1 do base = base + u16(lines[i]) + 1 end
  local line = lines[row]
  from, to = from - base, to - base
  if from < 0 or to < from or to > u16(line) then return end
  local a, b = byte_at(line, from), byte_at(line, to)
  if a > col or b < col then return end
  local erase = string.rep('<BS>', fn.strcharlen(line:sub(a + 1, col))) .. string.rep('<Del>', fn.strcharlen(line:sub(col + 1, b)))
  -- Replace mode's <BS> restores instead of deleting
  if erase ~= '' and api.nvim_get_mode().mode:sub(1, 1) == 'R' then erase = '<Insert>' .. erase .. '<Insert>' end
  M.type(s, erase)
end

local function boundary(s, i) -- i bytes is between two characters
  local b = s:byte(i + 1)
  return not b or b < 128 or b >= 192
end
function M.set(new)
  ensure()
  local old = text_of()
  if old == new then return end
  local m = api.nvim_get_mode().mode:sub(1, 1)
  if m == 'v' or m == 'V' or m == '\22' or m == 's' or m == 'S' or m == '\19' then vim.cmd('normal! \27') end
  local max = math.min(#old, #new)
  local p = 0
  while p < max and old:byte(p + 1) == new:byte(p + 1) do p = p + 1 end
  while not (boundary(old, p) and boundary(new, p)) do p = p - 1 end
  local s = 0
  while s < max - p and old:byte(#old - s) == new:byte(#new - s) do s = s + 1 end
  while not (boundary(old, #old - s) and boundary(new, #new - s)) do s = s - 1 end
  local function pos(text, off)
    local row, start = 0, 0
    while true do
      local nl = text:find('\n', start + 1, true)
      if not nl or nl > off then return row, off - start end
      row, start = row + 1, nl
    end
  end
  local c = api.nvim_win_get_cursor(M.win)
  local o = c[2]
  local lines = lines_of()
  for i = 1, c[1] - 1 do o = o + #lines[i] + 1 end
  if o > p then o = o >= #old - s and o + #new - #old or math.min(o, #new - s) end
  while o > 0 and not boundary(new, o) do o = o - 1 end
  local sr, sc = pos(old, p)
  local er, ec = pos(old, #old - s)
  local function undo_break() api.nvim_buf_call(M.buf, function() vim.cmd('let &l:undolevels = &l:undolevels') end) end
  undo_break()
  api.nvim_buf_set_text(M.buf, sr, sc, er, ec, vim.split(new:sub(p + 1, #new - s), '\n', { plain = true }))
  undo_break()
  local row, col = pos(new, o)
  api.nvim_win_set_cursor(M.win, { row + 1, col })
end

function M.enter(fresh)
  local mode = api.nvim_get_mode().mode
  local m = mode:sub(1, 1)
  if m == 'i' or m == 'R' or m == 'c' or m == 't' or m == 'r' or api.nvim_get_current_win() ~= M.win then return end
  local keys = m ~= 'n' and ESC or ''
  local c = api.nvim_win_get_cursor(M.win)
  local last = api.nvim_buf_get_mark(M.buf, '^')
  local char = fn.strcharpart(api.nvim_get_current_line():sub(c[2] + 1), 0, 1)
  -- unmoved since insert mode was left behind the cursor's character: go on there
  local after = fresh or (last[1] == c[1] and last[2] > c[2] and last[2] <= c[2] + #char)
  api.nvim_feedkeys(keys .. (after and 'a' or 'i'), 'n', false)
end

-- start ---------------------------------------------------------------------------------------------------------------
local function start()
  local win = api.nvim_get_current_win()
  local function floating(w) return api.nvim_win_get_config(w).relative ~= '' end
  if floating(win) then
    for _, w in ipairs(api.nvim_list_wins()) do if not floating(w) then win = w; break end end
  end
  -- a tree or a dashboard split opened at start
  for _, w in ipairs(api.nvim_list_wins()) do if w ~= win and not floating(w) then pcall(api.nvim_win_close, w, false) end end
  M.win = win
  local before = api.nvim_win_get_buf(win)
  M.lines = vim.split(initial, '\n', { plain = true })
  attach(M.lines)
  if api.nvim_buf_is_valid(before) and api.nvim_buf_get_name(before) == '' and not vim.bo[before].modified then
    pcall(api.nvim_buf_delete, before, {})
  end
  api.nvim_win_set_cursor(win, { #M.lines, #M.lines[#M.lines] })

  local watched = { 'complete', 'omnifunc', 'completefunc', 'autocomplete' }
  for k in pairs(vim.tbl_extend('keep', vim.deepcopy(WIN), GLOBAL)) do watched[#watched + 1] = k end
  au('OptionSet', { pattern = watched, callback = force_soon })
  au('ModeChanged', { pattern = '*:n', callback = function() pcall(wrap_esc) end })
  au('User', { pattern = 'VeryLazy', callback = force_soon })
  au('QuitPre', { callback = function()
    if not api.nvim_buf_is_valid(M.buf) then return end
    -- the draft has the text; unmodified, no quit stops at a question
    vim.bo[M.buf].modified = false
    if api.nvim_get_current_win() ~= M.win or api.nvim_get_current_buf() ~= M.buf then return end
    M.spare = api.nvim_open_win(M.buf, false, { split = 'above', win = M.win, noautocmd = true })
    note('mdp_leave')
    vim.schedule(function() ensure(); force() end)
  end })
  au('VimLeavePre', { callback = function()
    local ok, s = pcall(function() local s = place(); s.text = text_of(); return s end)
    note('mdp_bye', { info = ok and s or nil, dying = vim.v.dying })
  end })

  local sent = ''
  vim.on_key(function()
    pcall(function()
      if fn.reg_executing() ~= '' or api.nvim_get_mode().mode:sub(1, 1) == 'i' then return end
      local s = place()
      local key = table.concat({ s.row, s.col, s.vrow or '', s.vcol or '', s.rec, api.nvim_buf_get_changedtick(M.buf) }, ',')
      if key ~= sent then sent = key; note('mdp_pre', s) end
    end)
  end, api.nvim_create_namespace('mdp_composer'))
  note('mdp_ready')
end

-- after what the config schedules for after start (VeryLazy)
local function soon() vim.schedule(function() vim.schedule(function()
  local ok, err = pcall(start)
  if not ok then note('mdp_ready', tostring(err)) end
end) end) end
if vim.v.vim_did_enter == 1 then soon() else au('VimEnter', { once = true, callback = soon }) end
`
