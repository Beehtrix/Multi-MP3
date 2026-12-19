# Untangle: the engine core (the download path)

Pass #223 of the untangle epic (#221). Read whole, start to end: `src/downloaders/ytdlp_engine.py`, `src/coordinator.py`, `src/state.py`, `src/ratelimit.py`, `src/dedupe.py`, `src/health.py`, `src/models.py`, `main.py`, and beside them `tests/test_engine.py`, `tests/test_state.py`, `tests/test_ratelimit.py`, `tests/test_dedupe.py` and `tests/test_job_manager.py` (that last one never drives the engine). Settings (`src/settings.py`) and yt-dlp's own `YoutubeDL.py` (lines 2095-2200) were read only where the engine depends on them.

Date: 2026-12-19. Branch `untangle/2026-12-19`, head `2958c8a`. Nothing in the code was changed.

The research run (#32-#220) had already read this path closely. Every bug this pass met is already an issue and is linked below, not filed again. What this pass adds are five tidy-ups, all `type:task`, `P3`, `Later`: one fix per group, then one for the small leftovers.

## Fixes

**Put the folder names of downloads/ and the cover save in one module** (#250).
- The same dot-folder names are string literals in about 15 places: `.state` (state.py 410), `.archive` (state.py 419), `.cache/ratelimit-<provider>.json` (coordinator.py 77), `.cache/health.json` (health.py 45), `.cache/yt-dlp` (ytdlp_engine.py 314 and youtube.py 82, two copies that must match), `.partial/<provider>` (ytdlp_engine.py 317), `.partial/spotify-set-aside` (spotify.py 253), `.icons` (ytdlp_engine.py 802, spotify.py 375, web_app.py 184 and 635), `.metadata` (ytdlp_engine.py 1042), `.errors`, `.web`, and the cleanup that must know them all (maintenance.py 136-163, #128).
- `_save_cover` (ytdlp_engine.py 798-815) and `SpotifyDownloader.save_cover` (spotify.py 370-381) are the same code: same file name, same `urlopen`, same 15 s timeout.
- The engine's copy runs inside `_prepare` (562), before the first track is queued, with no Cancel check. A slow image server holds the resolver for up to 15 s. Same shape as #112 (Spotify).
- Related, not the same: #112, #229, #232 (temp-file suffixes).

**Write the provider names once** (#251).
- `ENGINE_PROVIDERS` (coordinator.py 22), the lane default (coordinator.py 369), the downloader pick (coordinator.py 86), `--providers` and "all" (main.py 52, 85), the allow-list in `StateStore.load` (state.py 437), `LABELS` and `provider == "spotify"` (health.py 32, 120), `PROVIDERS` (web_app.py 41; the web side overlaps #249), the labels in the two profiles, and the dicts in settings.py.
- The engine tests the provider name itself once: `self.provider == "youtube"` in `_song_meta` (ytdlp_engine.py 765), where a profile flag would do.

**Split `_prepare` and write the 403-means-rate-limit step once** (#252).
- The 403 to rate-limit conversion (with one auth refresh first) is written twice: `_resolve` (ytdlp_engine.py 505-508) and `_handle_failure` (859-863). The fixes for #63 and #66 must change both.
- `_prepare` (548-633) does five jobs in 85 lines. `by_key[t["key"]]` (621) is tied to the loop above it, which is the #67 crash.
- `indices` (555) is not filtered the way `entries` (554) is. yt-dlp can leave a falsy entry in `entries` while `requested_entries` keeps its index, and drops `requested_entries` when the list is the whole playlist (YoutubeDL.py 2108-2194). After a gap the zip (570) numbers every later track one too low. Rare, since `ignoreerrors` is off, but it would misname files.

**Move the Spotify flow out of `Coordinator`** (#253).
- The yt-dlp lanes have a class. The Spotify lane is the rest of `Coordinator`: `_download_spotify_link` (123-231, 108 lines with the closures `forward` and `on_songs`), `_copy_spotify_duplicates` (233), `_count_spotify_health` (260), `_ui_tracks` (276), `_retry_failed_spotify` (287-352).
- The same finishing steps are written twice with small differences: engine `_prepare` / `_land` / `_finish` (548-633, 727-752, 999-1033) against coordinator.py 151-231. Summary lines (engine 1018, 1027; coordinator 220, 225) and `health.record` (engine 449; coordinator 120) are separate copies.
- The call order into spotify.py (`tracks_from_songs`, `list_name`, `folder_for`, `prepare_state`, tidy, `set_aside_stale`, `skip_urls`, then `reconcile`, `restore_stale`, tidy) is known only to this method.
- Known bugs that live in this shape: #71 (a failure after spotdl never completes the link), #88 (a failing `on_songs` answers skip=[]).
- `_retry_failed_spotify` calls the private `_parse_spotdl_errors` (298): #113. Its events use `track_id` + `title` (328, 343, 345) where the engine sends `index` (866, 944). The page handles both (index.html 1001-1012). Comment posted on #226.

## Small untangles to do with the next change in this area (#254)

- `_promote` (ytdlp_engine.py 841): `return target` after the loop can never run.
- `copy_track` (dedupe.py 71): lazy `from src.tidy import write_tags`, though tidy.py (imports 37-38) never imports dedupe. `copy2` (75) is before the `try` (76): #72 and #232.
- `_run_engine_lane` (coordinator.py 83-88) resolves `lane()` and `_limiter` (73-74) resolves it again.
- `Coordinator.tui` (47) is the progress sink the web passes too; `_get_spotify` (62-69) sets `.cancel` and `.threads` after building the object.
- `health.assess` (health.py 125, 127) writes the UI's words "System → Update yt-dlp" into the engine's advice.
- One learned-rate file per provider serves every speed (coordinator.py 77, ratelimit.py 73): a careful run that climbs from 8 to 9 saves 9, and the next balanced run starts at 8.1 instead of 20, about 120 tracks from the top. A decision, not a bug.
- `state.mark` (295-331): `t.update(extra)` must stay after the `pop` of tagged/gain/match (314-316); `heal` (351) and `note` (333) change data without saving. Comments only.
- `state._INDEX_RE` (38) and `tidy._NUMBER_PREFIX` (tidy.py 377) are two regexes for the "(0001)" prefix and differ. Comment posted on #224.

## Already tracked: written here with the issue number, not filed again

- **A bug, not only a hidden link:** one track that always answers 403/429 is requeued first every time and stalls the lane: `_handle_failure` (854-868), #63. Same rule written in `on_rate_limited` zeroing `_streak` (ratelimit.py 156).
- **A bug:** the same playlist twice in a run downloads every track twice: `_Playlist` per link (430), `StateStore.open` shares one record (state.py 421), #64.
- **A bug:** the YouTube fallback is unthrottled, and `_from_youtube` (908) bails on `_stopping()` (which includes `_halt`) while `_handle_failure` (872) only requeues on cancel, so a track is marked UNAVAILABLE with no search: #65.
- **A bug:** a stale client id gives a false cooldown and saves the halved rate: `_try_refresh_auth` (973-988), `_save_learned` in `on_rate_limited` (ratelimit.py 158), #66.
- **A bug:** an empty resolve with unfinished tracks raises KeyError: `by_key[t["key"]]` (621) after the guard in `sync_tracks` (state.py 254), #67.
- **A bug:** a corrupt record is replaced without a word (state.py 149-156) and `version` is never read (141), #68.
- **A bug:** a failing `save()` kills a worker or the resolver: `_work` (660-662), `_produce` (470), #69.
- **A bug:** a locked destination file means re-downloading three times and deleting the finished copy: `_promote` (833-840), `_land` (743), `run` (448), #70.
- **A bug:** a failing copy only guards OSError: `_copy_duplicate` (788), `_copy_spotify_duplicates` (250), `copy_track` (dedupe.py 75-81), #72.
- **A bug:** two copies of one song in a playlist are keyed by position: `_prepare` (571-573), #73.
- **A bug:** the 260-character path limit: staging, `_promote`, `_write_metadata` (1042-1047), #74.
- **A bug:** same-name playlists collide in the folder, `.icons` (802), `.metadata` (1039-1047), staging and `_promote` (835): #75 (and #122 for tidy's side).
- Per-track full-record saves are quadratic (state.py 392-395): #76. Whole-library re-reads: `StateStore.all` (444), `shares_folder` (454), `DoneIndex.__init__` (29), `moved` (57), `_check_health` (421): #77.
- Health advice can fire on one failed track (health.py 28-29, 108) and `record` trusts the file (56-67): #78.
- Dead and duplicated code: `index_files`, `is_done`, `_VERSION`, `--parallel` (main.py 42), the two UI-track builders (ytdlp_engine.py 609-618, coordinator.py 276-283, which disagree on FAILED) and the two copy-duplicate routines: #79.
- Premieres and livestreams are marked gone for good: `_UNAVAILABLE_MARKERS` "is not available" (80): #80. No back-off between retries and UNAVAILABLE never expires: #81. Costly fallbacks logged at debug, no failed tracks named: #82 (ytdlp_engine.py 593, 788, coordinator.py 251, 425).
- `--tui` and no CLI reset/retry: #83. Test gaps (`_resolve`, `_folder_for`, `_try_refresh_auth`, `process_all`, `_promote`, `save()` raising): #84; `test_engine.py` replaces `_resolve` and `_ydl` by name in every test (103-104, 268, 285, 338, 352).
- Lost or overwritten files outside this area: #87, #88, #89 (Spotify path, #222).
- `.m4a` is not understood by `index_files` (state.py 98) and `copy_track` (dedupe.py 77): goes with #218. `test_index_files_maps_leading_numbers_to_mp3s` (test_state.py 184) asserts the `.mp3`-only rule.
- The temp-file suffixes and `copy_track`'s missing retry are #232 (file handling pass). The web-side `parallel` flag (web_app.py 366, job_manager.py 24, 131) and bare exit numbers are #246 (web pass).

## Looked at and left alone

- **`_AnyEvent` (ytdlp_engine.py 159) and `_WorkQueue` (178) are hand-made** and poll every 0.25 / 0.5 s. They exist so Cancel and the lane's give-up are one stop signal and a requeued item keeps the queue open (the docstring says why). Standard library types would not do both.
- **`overwrites=True` with a staging folder** (363, 427, 817-841): the incident is in the comments (yt-dlp deletes the old file first). The double `rmtree` of staging (427, 448) is deliberate: only one job runs at a time.
- **Repeated checks around the file swap** (`_promote` retries, `_land` keeping a file whose tagging failed (740-741), `heal`): each covers a different crash point (rule in the skill's "In this repo").
- **`_resolve` and `_process` both call `limiter.acquire`** (490, 689): playlist reads cost requests too; the shared budget is the point.
- **`give_up_after = 5` is set by no profile** (151): the tests set it (test_engine.py 391); it is a real knob.
- **`consecutive_hits` (ratelimit.py 92)** is read only by tests: a seam a test needs.
- **`_BREAKAGE` regexes and the `MIN_TRACKS` numbers in health.py** are tuned numbers with a comment; the bug is the threshold edge (#78), not the constants.
- **`playlist_key` per-provider rules** (state.py 41-67): the SoundCloud form is byte-identical to the old archive names on purpose; the Spotify no-lowercase rule has a comment and a test.
- **Cross-module private calls inside the engine file** (`_YdlLogger` reaching `engine._tls`, 284) are one file and one design.
- **`_resolve` error retry back-off `5 * attempts` (514)**: fine for the playlist read; the per-track back-off is #81.
- **`-p/--parallel` kept for old scripts** (main.py 42): documented in README 133 and passed by run.ps1 20; removing it is #79's decision.
- **`-i/-o` beside the positionals** (main.py 22-33): two ways to say one thing, kept for old scripts.
- **Test-only inline imports** (test_engine.py 252, 314-315): fine.
- **A learned rate that only saves on a change** (ratelimit.py 127, 158): short runs leave the file alone, so no decay. Only the speed question under #254 remains.
