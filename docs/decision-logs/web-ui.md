# Web UI: decision log

Untangle pass #226 (epic #221). Files read start to end: `templates/index.html` (1,734 lines, markup and the inline script), `templates/playlist.html` (139), `static/style.css` (545). There are no test files for these pages. Read on 2026-12-19, branch `untangle/2026-12-19`, head `2958c8a`. Nothing in the code was changed.

Already known and not filed again: the A · Tidy redesign (#86, the owner picked A on 2026-12-18; its code is in `design-archive/2026-12-18-web-ui/DECISIONS.md`) and the audit issues #194-#215. Also already filed by the research run: #147 (Escape on a Reset dialog confirms it after an earlier OK; the cause is `confirmDialog`, index.html 250-259, which never clears `returnValue`), #152 (`api()` turns a list `detail` into "[object Object]", 236), #155, #159 (the 3 s status poll, 1731), #160 (`renderTrackHeader` loops per event, 1155), #162 (the playlist page: 200 for a missing folder, no audio `error` handler), #163 (the `parallel` fallback in History, 1639).

## The fixes

**Fix "Took" in History, which can print "1m 60s".** #234
- **A bug, not only a hidden link:** `fmtDuration` (index.html 266-271) floors the minutes and then rounds the leftover seconds, so 119.6 s prints "1m 60s", 3599.7 s prints "59m 60s", 59.7 s prints "60s".

**Keep the now-playing announcement on phones.** #235
- **A bug, not only a hidden link:** `#now-playing` (playlist.html 72) is the `aria-live` region, and `.player-title { display: none }` (style.css 525, under 760px) removes it from the accessibility tree. On a phone a screen reader is never told which song started. Hiding it visually only keeps the look.

**Share the head, the brand and the icon sprite between the two pages.** #236
- Favicon data URL, font preload, stylesheet link, brand and the first symbols are written twice: index.html 3-11, 15-16, 34, 42 and playlist.html 3-11, 13-15, 21, 26.
- `i-wave`, `i-play` and `i-disc` are in both sprites; the playlist page also has `pause`, `prev`, `next`, `shuffle`, `back`.

**One table for the run, playlist and track states.** #237
- States are named in many places: `STATUS_LABEL` (360), `linkStatusFromCode` (876), the map in `finishLive` (1036), `TRACK_ICON` / `TRACK_WORD` (1104-1105), `CARD_STATE` (1286), lane words in `syncAccordion` (1324-1328); and in CSS `.run-status[data-state]` (142-147), `.sync.*` (232-234), `.lane-state.*` (324-327), `.pl-row[data-state]` (345-349), `[data-state] .bar .fill` (359-362), `.trk[data-s]` (385-390), `.status-chip.*` (435-438).
- `complete` for a playlist and `completed` for a job (362 vs 877).
- The Library rows borrow the bar colours from `[data-state]` through `row.dataset.state` (1450); nothing says so.
- The wording itself is #196 and #211; any visual change is a decision.

**Delete the dead CSS and icon, and the `!important` pairs.** #238
- `.section-title` (css 170) and `.pp-off` (257) are used nowhere; `i-copy` (index.html 33) is never drawn.
- `.link-label` (css 221-225) and `.segmented` (285) use `!important` to beat the generic input rule (201) and `.run-bar fieldset` (266).

**Small helpers for code the script repeats.** #239
- "Busy" is `running || stopping` at 370 and 651 but only `running` at 1439: while a run is stopping, a Library search re-enables Reset all (the server answers 409).
- The 409 text 'Wait for the current download to finish first.' at 1526, 1543, 1691; other catches print `e.message`.
- External links built by hand at 531-534, 1249, 1568-1573, 1583-1584 (the last has no `rel`).
- `fill.style.width` at 1493 bypasses `setWidth` (224); `renderParsePreview()` at 632 does not depend on the chips.

**Loaders that read state before it exists or fail quietly.** #240
- `renderNotifyButton` (1704-1711) reads `lastStatus.notify_configured` before the first poll when the page opens on `#system` (startup order 1727-1731).
- The Failed-tracks click (1562-1567) has no `try/catch`; `renderReport` reads `t.artists[0]` (1602) with no guard.

**Mark placeholder track rows with a flag.** #241
- `ensureTracks` invents "Track N" (834) and `isPlaceholder` (778) finds them by pattern, so a real song named "Track 1" gets overwritten by a file name (968, 987).

**Give the numbers that must match a name.** #242
- 44px margin of `.pl-log-pane` and `.track-list` (css 365, 370) = 32px column + 12px gap of `.pl-line` (331).
- `padding-bottom:120px` on the playlist page (playlist.html 30) = the fixed `.player` (css 489).
- `.pl-line` columns written four times (331, 512, 535, 538); `z-index` 4, 5, 6, 10, 20 with no scale.

**Decision (needs mock-ups first): the Live track-list indent on touch tablets.** #243
- On `(pointer: coarse)` the toggle column becomes 44px (css 535) but the indent stays 44px, so above 760px the list sits 12px left of the name. A · Tidy does not touch it.

## Small untangles to do with the next change in this area

Not worth an issue each; they go with any edit to the nearest code.
- `saveEntries` (466-483) builds the PUT body by hand (475) and the page decides "rejected" by comparing typed and returned URLs (567). Both are the other side of `links.apply_edits`: commented on #224.
- `track.log` is told apart by `d.event === 'log'` (929); CLAUDE.md's protocol shows no `event`. `_CONTROL_MARKERS` keeps types the page never reads. Commented on #225.
- Spotify rows are matched by name (`addTrackKeys` 787, `lookupTrack` 800, `applyTrackEvent` 975-1014): commented on #222. Engine fields the UI trusts (`index`, `match.score`, `unavailable`): commented on #223.
- The `provider.cooldown` announcement (946) uses `d.seconds * 1000` with no default, while 943 uses `|| 0`.
- `'Download failed'` is typed at 870, 1017 and 1108 (wording is #209).
- Two `toLocaleString()` uses (1426, 1630) while every other number is formatted by hand.
- `info.expanded` is read for the toggle's label (1356) and `aria-expanded` is set in `toggleTracks` (1379): two writers of one state.
- Browser notification permission is asked on the first Start (672-674) and again by the System button (161): two entry points.
- `lastParsed` (448) repeats the provider list by hand; `PROVIDER_ORDER` (306) is the one list.
- The lane head is an `<h2>` holding the toggle, stats, rate and state (1206-1217): its accessible name is the whole line.
- Cards use `<a>` without `href` for a non-URL id (1249).
- `renderEnvWarnings` (400-415) types install advice ("pip install deno") that the server could send.
- `.lib-meta .left` (css 415) and `.sync.left` (233): a class named "left" (#196's vocabulary).
- The Start button awaits `saveRaw()` and starts the run even when that save failed (670-676, 589): part of #200.

## Looked at and left alone

- `mk`, `icon`, `setIcon`, `setText`, `setAttr`, `setWidth` and the "no `innerHTML` with data" rule (index.html 197-224): written in CLAUDE.md.
- `linkStatusFromCode` (876): a copy of the `src/models.py` codes, with the comment naming it.
- Brand hex colours and SVG paths in `PROVIDER_BRANDS` (292-305): provider logos, not tokens.
- The favicon colour `%236fdae6` (index.html 9, playlist.html 8): a data URL cannot read a CSS variable.
- `fmtBytes`, `fmtClock`, `plural`, `shortUrl`: small and used.
- `prefers-reduced-motion` with `!important` (css 541-545): the standard reset, and the comment says why.
- Comments that tell an incident (the `entry()` lookup 496-500, the opacity note css 216, the `.btn-lines` note css 269, the bounded logs 735): kept.
- `.btn-sm` 30px (css 192) rising to 44px on touch because `.btn` comes later (529): works; #203 covers the targets that stay small.
- The `pointer: coarse` blocks (528-539) are the 44px rule from CLAUDE.md.
- One layout breakpoint (760, css 501); A · Tidy adds 360 and 400 on purpose (#86).
- History's `j.speed || (j.parallel ? ...)` (1639): an old-entry fallback, tracked in #163.
- The playlist page's queue code (playlist.html 81-135): one page, no copy elsewhere.
- Tooltip-only facts, raw status words, the 40px chips, the names "left" / "to do", dialog focus, unnamed cards, the playlist page's two numbers: known (#196, #197, #203-#206, #211).
