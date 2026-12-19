# Untangle: the Spotify path and the spotdl runner

Files read, start to end: `src/downloaders/spotify.py` (383 lines), `src/downloaders/spotdl_runner.py` (58), `src/downloaders/base.py` (417), `src/downloaders/youtube.py` (123), `src/downloaders/soundcloud.py` (240), `src/match.py` (242), and beside them `tests/test_spotify_state.py` (252) and `tests/test_match.py` (76). I also read the parts of `src/coordinator.py` (lines 100-360) and `src/tidy.py` (`match_files`, `_norm`) that call into these files, and spotdl 4.5.2's own `Song`, `get_simple_songs`, `console/download.py` and `formatter.py` in `.venv-spotdl` (read only; spotdl was never run).

Date: 2026-12-19. Branch: untangle/2026-12-19, head 2958c8a. Pass issue: #222. Nothing in the code was changed.

The research run (#32-#220, index #217) had already covered this area closely (#87-#114). This pass found only a handful of new things, and the log links the rest to the issue that already tracks it instead of filing it again. **No new bugs were found.**

## What the pass found

**Name the "settled" track states once (#227).** Not a bug.
- `(DONE, UNAVAILABLE)` means "spotdl must not touch this track" and is written five times: `skip_urls` (spotify.py 248), `set_aside_stale` (269), `reconcile` (346), `on_songs` (coordinator.py 160), `_copy_spotify_duplicates` (coordinator.py 242). The skip list, the set-aside and the reconcile must agree on it, and `src/state.py` (`STATUSES` 34) has no name for the subset.

**Pin the runner's marker and field list to what the app reads (#228).** Not a bug.
- `spotdl_runner.py` cannot import `src`, so `MARKER` (28) and `FIELDS` (29-30) are forced copies. Neither names the code that reads it. `MARKER` equals base.py `SONGS_MARKER` (34). `FIELDS` must cover song_id, url, name, artists, duration, track_number, list_name, list_position (spotify.py 124-158) and cover_url (coordinator.py 162). Nothing checks this; a field dropped from `FIELDS` would arrive as `None` with no error.
- Checked: all 13 names in `FIELDS` exist on spotdl 4.5.2's `Song`. `get_simple_songs` is imported by name into `spotdl.console.download` (download.py line 8), so patching the module attribute (runner 37, 52) works.
- Four of the 13 (album_name, disc_number, list_url, list_length) are sent and read by nothing in `src`. Which to keep belongs to #114.
- The runner holds no other helper copies. Its docstring documents the protocol (13-16) and its `sys.path` strip (22-26) names its reason.
- spotify.py's own `SONGS_MARKER` (17) is never read: dead. The three-copy problem is #113.

**Small untangles, to do with the next change in this area (#229).** Gathered under one issue:
- Dead parameter `say` of `SoundCloudDownloader._client_id` (soundcloud.py 150).
- match.py `_STOP` has "&" (43) that `tokens` cannot produce; "explicit" in both `_NOISE` (47) and `_OPTIONAL` (51); `artist_hit` tokenises twice (210).
- Browser User-Agent written twice (soundcloud.py 33, spotify.py 380).
- Two patterns for one spotdl error line (base.py 109 and 389).
- `restore_stale` (spotify.py 301-302) has a redundant second test (rewritten anyway by #87).
- The default of 6 spotdl threads in spotify.py 64 and coordinator.py 68.
- A second text normaliser in match.py (`fold`, 66) next to tidy.py `_norm` (390); undocumented difference.
- `save_cover` (spotify.py 380) writes in place; a cut write leaves a half image that `exists()` (376) keeps.
- spotdl's number padding assumed in coordinator.py 304; checked against spotdl 4.5.2 formatter.py 242/249 (correct), to be said in a comment at `OUTPUT_TEMPLATES` (24).
- `_download` (base.py 252) does not kill the child on an exception after `Popen`.
- `_backfill_titles` (soundcloud.py 135-139): a non-list reply marks a whole chunk "no length" for good.

**Check one real small playlist after a spotdl bump (#230).** Needs a watched session; needs:watched-session.
- The runner patches a private name in `spotdl==4.5.2` (requirements-spotdl.txt 125). Offline reading says it fits; only a real run proves handshake, skip, set-aside after Stop, and padding for recovered files.

## Already tracked (found again, not filed again)

Each of these is a real problem in the area that the research run had already logged:

- The handshake answers `skip=[]` when the track-list step fails, and with `--overwrite force` (spotify.py 108) spotdl then re-downloads over the whole playlist (base.py 129-137): **#88**, with **#71**.
- `restore_stale` (284) deletes the good set-aside copy when a truncated new file is there: **#87**. A failed set-aside is only logged at debug (278): **#89**. Stop racing the handshake: **#105**.
- `spotdl_folder_name` (39) does not collapse repeated spaces as spotdl's `sanitize_string` does (formatter.py 115, confirmed in the source): **#90**.
- Non-Latin names: spotify.py `_norm` (45) is ASCII only, so `_name_key` (193) is "" and `match_files` (212, no empty-key guard, unlike the title branch at 221 and tidy.py 459) maps every such track to one file: **#91**.
- `_looks_truncated` (318) deletes on any read error: **#104**. `match_files` is O(tracks x files): **#106**.
- Subprocess runner: `reader.join()` without a timeout (243): **#92**. Child-tree kill snapshots once (401): **#93**. The `_reader` `except Exception: pass` (216): **#94**. The noise filter, `DEBUG` skip and quote handling (24-31, 91, 163): **#109**.
- `search_and_download` (262) ignores Stop and re-implements `YouTubeMatcher.download` with different flags (`--add-metadata`, no `--retries`: base.py 319-332 against youtube.py 16-32); `BaseDownloader` imports the whole engine through `YouTubeMatcher` (base.py 17): **#95**, **#113**.
- No rate limiter on the recovery pass: **#96**. Cover download on the handshake path and never refreshed (371): **#112**. Client secret on the command line (98-99): **#111**.
- Scoring: other artist accepted when length agrees **#97**, missing version words **#98**, clean/explicit **#99**, Indic and Thai tokens **#100**, stop-word-only titles **#101**, swear filter strips whole words **#102**.
- Same song twice in one playlist is skipped by URL: **#103**. Multi-disc albums numbered by `track_number` only (spotify.py 134): **#114**.
- SoundCloud: client id not cached negatively, 90 s waits: **#107**. Title and length backfill silent on 401/403: **#108**. Stale id: **#66**.
- Test gaps: the real `_download`, the runner, SoundCloud hooks: **#110**. Not tested either: `Candidate.from_entry` (match.py 108), `restore_stale` from a crashed run (only the happy path, test 118-138), `save_cover`.

## Links into other areas

- Coordinator lines 160, 242, 304 and the "settled" pair (#227): engine core (#223) and file handling / state (#224). Commented on both.
- tidy.py `_norm` (390) and `name_matches`, which the #91 fix should use: file handling (#224). Commented.

## Looked at and left alone

- **spotdl_runner.py's copies** (`MARKER`, `FIELDS`): forced, the runner cannot import `src`. Kept; only the missing names and the missing check are filed (#228).
- **The `-I -X utf8` launch** (spotify.py 90-96) and the runner's own `sys.path` strip (runner 22-26): each has an incident comment, and `test_runner_is_launched_isolated` pins the first.
- **OUTPUT_TEMPLATES** (spotify.py 24-29), `YouTubeDownloader.OUTTMPL` (youtube.py 43), `SoundCloudDownloader.OUTTMPL` (soundcloud.py 39): old templates compute the folder name; changing them re-downloads playlists.
- **Repeated checks in `set_aside_stale`, `restore_stale`, `reconcile`**: each covers a different crash point (CLAUDE.md "Never lose an existing file").
- **`--extractor-retries` 0 in SoundCloud against 1 in YouTube** (soundcloud.py 61-63, youtube.py 31): the SoundCloud comment gives the reason (the shared limiter does the backing off).
- **Thresholds in match.py** (`ACCEPT` 0.70, 12 s / 10 %, tie-breaks): tuned on real searches, per the comments; scoring gaps are #97-#102.
- **`_swearing` second query** (match.py 63, 150-157): the reason is in the comment; the over-broad strip is #102.
- **The two `_norm`-like pairs in spotify.py** (`_LEADING_NUMBER` 31 against tidy `_NUMBER_PREFIX` 377): different jobs (strip against capture), harmless.
- **`.mp3`-only checks** (spotify.py 208, base.py 290/295, tidy.py 384): correct today; they become work only with #218-#220 (AAC), which already says ".m4a like .mp3 everywhere".
- **Failures logged as `debug` in `save_cover`, `_backfill_titles`**: best effort by design (#108, #112 cover the cases that matter).
