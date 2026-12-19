# Untangle: file handling (names, tags, levelling, links)

Pass #224, part of the untangle epic #221. Read whole, start to end: `src/tidy.py` (758 lines), `src/loudness.py`, `src/links.py`, `src/utils.py`, `src/settings.py`, `src/maintenance.py`, `src/notify.py`, plus `src/match.py` and `src/dedupe.py` (the file-writing path), and their tests (`test_tidy`, `test_loudness`, `test_links`, `test_settings`, `test_maintenance`, `test_match`, `test_dedupe`). Date: 2026-12-19. Branch `untangle/2026-12-19`, head `2958c8a`. Nothing in the code was changed.

Tonight's research run already filed most of what this area has wrong (#115-#141, #106, #18, #74). Those are written below as links, not filed again. Three new issues came out of the read: #231, #232, #233.

## Fixes

**A bug, not only a hidden link: make `Finisher.needs` and `Finisher._run` build the same plan.** #231
- `_run` (tidy.py 716-717) builds the plan with `fallback_title` (the title already inside the file) when the record's title is mangled (U+FFFD). It stores that plan's `sig` as `tagged` (725).
- `needs` (679-684) and `tidy_playlist` (541) call `plan_for` with no fallback. They get a different `sig`, so the track is queued again on every run, and tidy never gives its file a name. Checked with a throw-away script against a temp store: `needs` is True again after the Finisher ran.

**Name the temp-file suffixes in one place, sweep all of them, and let `copy_track` retry.** #232
- `.finishing` (tidy 315), `.copying` (dedupe 74) and `.recovering.mp3` (base.py 294, Spotify area) are each written in one file and swept by literal globs in `cleanup` (maintenance 147). Nothing says they belong together.
- `.recovering` is not in the sweep at all; a crash leaves a hidden song-looking file that `folder_stats` (maintenance 173) counts.
- `copy_track` (dedupe 80) uses plain `os.replace`. `finish_file` uses `loudness.replace_file` (loudness 294), which retries when a player holds the file open on Windows.

**Small untangles to do with the next change in this area.** #233
- The "+0 (left as is…)" tag text is a literal in tidy 326; `loudness.gain_text` (275) builds every other. Both must start with a signed number for `read_gain` (269).
- `Finisher.__init__` (tidy 666) turns levelling off silently when ffmpeg is missing.
- `{PROVIDER}_MIN_RATE` (settings 79) is read but is not in CLAUDE.md's table.
- `_norm` is called in `plan_for` (tidy 226) above its definition (390).

## Already tracked (links, not filed again)

- **Links file:** an indented or BOM-prefixed `#` stays on (utils `clean_url` 107, links `parse` 39-40) #115; stale line numbers (links `apply_edits` 68, 90-95) #116; lines rewritten that were not touched #117; truncating save #118; share links (`clean_url` 114-136) #119; three parsers of links.txt (links `parse` 34, utils `read_links` 156, web_app) #138.
- **Levelling:** `measure` (loudness 46) returns None for silence, a missing ffmpeg, a timeout and an undecodable file, and `finish_file` (tidy 309-314) marks all of them "+0" #120; no redo or undo #131; Stop waits for ffmpeg, whole file read into memory (tidy 310, 324) #134; pure-Python `_crc16` (loudness 189) #18.
- **Names:** `safe_filename` (tidy 137) device names, bidi, byte length #125; no Unicode normalising #126; `clean_title` edge cases (109) #127; case-only rename never applied (tidy 549, 566) #124; 260-character paths #74.
- **Matching and tidy:** short titles accept almost any file (`_fits` 406) #123; shared folder moves another playlist's file (tidy 577-586) #122; a crash while parked leaves `.tidy-<hash>.mp3` (568) #121; `_removed/` has no listing or purge (tidy 495, 511) #141; `match_files` (429) is O(tracks x files) #106.
- **Finisher:** failures logged at debug level (tidy 723) and retried forever #133; `needs`/`plan_for` quadratic (tidy 226) #135; polling `close` (747), duplicate `except` (loudness 263-266), `utils.py` catch-all, `tidy.py` doing five jobs, three letter-folding normalisers (tidy `_norm` 390 and `_same_name` 94, `match.fold` 66, spotify `_norm` 45), `env_int` next to `_env_num`: all in #138.
- **Settings and environment:** unvalidated values, two readers of `{P}_RATE` (`_env_num` 43, `env_rate_override` 53), LEVEL_* read in loudness 284/289 and tidy 647 #132; whole environment passed to child tools (utils `subprocess_env` 29) #140; `spotdl.log` never rotates (utils 97) #139.
- **Maintenance and notify:** cleanup and the update know only this process's jobs #128; one-click yt-dlp update (`_install` 85, `update_ytdlp` 102) #129; `versions` starts several Python processes per request #130; notify runs before `job.completed` #136.
- **Tests:** missing cases for links, notify, `_removed` round trip, Finisher stop, failed levelling, maintenance, settings errors #137.
- **Format:** every `.mp3` literal and the ID3-only paths (`file_name` 151, `plan_for` 229, `numbered_files` 384, `write_tags` 261, `finish_file` 295, `_frames` loudness 144) belong to #218, #219, #220. A comment with the full list is on #218 and #219.

## Links to other areas

- **Web server (#225, comment added):** "is NOTIFY_URL set" is decided in notify 25 and web_app 302 and 669; `folder_stats` (maintenance 173) and web_app 693 count the same thing twice.
- **Spotify path (#222, comment added):** base.py 294 writes the `.recovering` temp file (sweep is #232). spotify.py `_norm` (45), `_LEADING_NUMBER` (31) and `.mp3` (208) mirror tidy's `_norm`, `_NUMBER_PREFIX` (377) and `numbered_files`; that pass logged the Spotify side.

## Looked at and left alone

- `tidy._move` and `_unique` (359-374): `os.rename` refuses to overwrite on Windows on purpose; the 1000-name limit is far beyond any real collision.
- `finish_file`'s window between the "file changed" check (328-330) and `replace_file` (331): the comment says the original is checked, and Finisher and tidy do not work on one playlist folder at the same moment in practice.
- `tidy_playlist`'s six phases (475-619): long, but each phase has a comment with its reason, and the swap/park logic is an incident fix. The split is already in #138.
- `shift_gain` clamps and `_INAUDIBLE_BELOW` (loudness 88-93, 218-252): a comment tells the incident (a fade-out to gain 0).
- `write_tags` untranslated load (tidy 261-286): CLAUDE.md names it as a rule (never `update_to_v23()`).
- `match.py`: pure, well-commented, 0.70 threshold tuned on real searches. Its `_NOISE` words partly repeat tidy's junk words, but the comment (45) names the source and says why the two differ. Its import of `clean_title` and `uploader_name` from tidy is the only needless link, and #138's split of tidy removes it.
- `dedupe.DoneIndex.moved` (53) walks the whole index per move: fine at library size.
- `notify.py`: the title is stripped to ASCII (36) on purpose, since HTTP headers are latin-1; a failed ping never raises.
- `settings._BALANCED` / `_CAREFUL` numbers: the comment names where they come from (yt-dlp's own estimate).
- `maintenance.cleanup`'s `.partial` rule keeping `spotify-set-aside` (166-169): the never-lose-a-file rule.
- `PlaylistState` access from tidy (`st.note`, `st.file_path`): belongs to the state area.
