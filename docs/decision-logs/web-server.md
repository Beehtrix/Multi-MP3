# Untangle: the web server (routes, jobs, events, CLI glue)

Files read, start to end: `web_app.py` (709 lines), `src/job_manager.py`, `src/event_bus.py`, `src/web_progress.py`, `src/web_handler.py`, `src/notify.py`, `src/maintenance.py`, `main.py`; tests `tests/test_web.py`, `tests/test_job_manager.py`, `tests/test_event_bus.py`, `tests/test_maintenance.py`, `tests/conftest.py`. Read beside them to check the other half of a link: `src/models.py`, the run-end and provider code in `src/coordinator.py`, `src/tui.py`, `src/state.py` (`summary`, `load`), `src/match.py` (`Want.query`), and `handleLiveEvent` and the failed-report code in `templates/index.html`.
Date: 2026-12-19. Branch head: `2958c8a` (branch `untangle/2026-12-19`). Pass issue: #225, epic #221.
Nothing in the code was changed.

Already known (tonight's research run, #142-#164) and not filed again: the login, origin and security-header problems (#142-#145, #158), the download and listing routes (#146), a job whose setup fails wedging the manager (#148), the per-job logger holding the bus (#149), `jobs.json` writes and growth (#150, #151), double starts and Stop starting the next run (#153, #154), the lost replay head when the cap is hit (#156), unbounded request bodies (#157), polling and per-request re-reads (#159, #161), dead routes and a per-request Jinja environment (#163), and test gaps (#164). Also known from other tonight issues: cleanup deleting another process's staging files (#128), three Python processes per `/api/system` and again at the end of a run (#130), notify before `job.completed` (#136), links.txt saved by truncation (#118), and `.mp3` literals everywhere (#218).

## Fixes

**Name the event types once and choose the bus lane from the type, not from the JSON text** (#244).
- `EventBus._is_control` (src/event_bus.py 74-76) finds state events by searching the first 64 characters of the JSON for strings like `'"type": "link.'` (`_CONTROL_MARKERS` 30-37). It works only while every producer writes `type` first and uses the default `": "` separator.
- The names of the events are literals in four places: `WebProgress` (src/web_progress.py 37-104), web_app.py (`job.started` 221, `job.{status}` 246, two hand-built `done` payloads 433 and 458), `_CONTROL_MARKERS`, and the page's `handleLiveEvent` (templates/index.html 880-952). Nothing ties them. CLAUDE.md's sentence about adding a new type is the only guard.
- `tests/test_event_bus.py` pushes hand-written events; no test checks that every type `WebProgress` emits is classified, or that the page handles it. `track.log` is shed and `track.progress` is kept by one closing quote (event_bus.py 36).
- Link: #156 (cap), #164 (test gaps). The page half is the web UI pass's (#226).

**Stop sending the `task.*` and `progress.*` events the page ignores, and delete the unused methods** (#245).
- `add_task` / `advance` / `start` / `stop` (web_progress.py 37-59) emit `task.add`, `task.advance`, `progress.start`, `progress.stop`. The Spotify lane calls the first two (coordinator.py 104, 119) and `process_all` runs `with self.tui` (379). They are classified as state (event_bus.py 33-34), kept for replay, and `handleLiveEvent` has no branch for them. They use up the 60,000-event cap of #156.
- `WebProgress.update_description` (52) and `set_bus` (24) have no caller. `DownloadProgress.print_summary` (src/tui.py 104) has none either.
- Stale docstrings: web_progress.py 1 ("async queue"), web_handler.py 15 ("deque + lock"); already in #163 point 4.

**Write the job-status words and exit codes once** (#246).
- `complete_job` (src/job_manager.py 167-181) tests `exit_code == 0` and `== 2`; src/models.py already names `CODE_OK` / `CODE_PARTIAL` (4-7) and says the UI shares them. `run_download_job` writes `exit_code = 1` for a crash (web_app.py 235).
- Status names also appear in `FINISHED` and the `Job.status` comment (job_manager.py 14, 20), in `job.{status}` (web_app.py 246), in `run_summary` (notify.py 48-54), and in a fallback at web_app.py 241 that turns code 2 into `failed`, unlike `complete_job`. The page repeats them (`linkStatusFromCode`, `finishLive`, `STATUS_LABEL`); that is #226 / #237.
- `complete_job` takes no job id and closes whichever job is current. Nothing says only the current job's thread may call it.

**A bug, not only a hidden link: the finished-run summary and the History row leave out unavailable tracks** (#247).
- `Coordinator.totals()` (coordinator.py 431-438) returns `unavailable`, and `total` includes it. `complete_job` (job_manager.py 183-187) and `run_summary` (notify.py 41-55) drop it. A run that ends with code 0 (every track done or gone at the source) is announced as "all done" with "130/137 tracks downloaded", on the phone ping and in the Live tab (web_app.py 242-249). The History row prints `done/total` (index.html 1636) with the same gap.
- `missing_tracks` (job_manager.py 187) re-derives `PlaylistState.summary()["left"]` (state.py 225).

**One end-of-run step for the web job and `main.py`, and one "NOTIFY_URL is set" check** (#248).
- Summary, advice and ping are built inside the web job thread (web_app.py 239-249). `main.py` (95-96) never pings, although notify.py and CLAUDE.md describe NOTIFY_URL as the ping on run end. Whether the CLI should ping is the owner's call; the issue says to ask.
- "Is NOTIFY_URL set" is decided in notify.py 24, web_app.py 302 and web_app.py 669 (the file-handling pass found the same three).
- Link: #136 (ping before `job.completed`), same lines.

## Small untangles to do with the next change in this area (#249)

- links.txt read three ways the same way (web_app.py 321, 339, 358). The write at 346 is #118.
- The job is marked running before its event log exists: `_start` (job_manager.py 142-146) vs `_launch` (web_app.py 199-204, 255-257). A poll in that gap attaches to a job with no stream.
- Two hand-built `done` events with different defaults for a missing job: `unknown` (web_app.py 430) and `completed` (457).
- `api_status` sends `default_speed` and `output_dir` (web_app.py 300-301); the page reads neither. `Job.missing_tracks` is unread by the page.
- Provider names written in web_app.py 41, main.py 52 and 85 (a different order), state.py 437, coordinator.py 22 and 369. One tuple in settings.
- `mp3_count` counted a second way in web_app.py 693 (route unused, #163) next to `maintenance.folder_stats` (173).
- The failed-track search query (web_app.py 560) repeats `Want.query` (match.py ~140); the YouTube and SoundCloud search URLs are written in web_app.py 583-584 and index.html 1604-1605.
- `main.py`: `--speed` has `default=None` and is then replaced (35, 68-69); `--parallel` (41-44) is parsed and never read (kept for old scripts and documented, removed together with `Job.parallel` and web_app.py 366-367).
- A comment on `JobManager._start` (143): clearing the shared `cancel_event` is what lets the next job run after a Stop.

## Links into other areas (also commented on those passes)

- To #224 (file handling): the retry rule lives in the route, not next to `StateStore.reset` (web_app.py 526-544 marks FAILED and UNAVAILABLE back to PENDING; `_failed_report` 547-564 repeats the same pair); `state.load` has its own provider tuple (state.py 437); `maintenance.cleanup` sweeps temp names by literal (147, 168) that tidy.py 315, dedupe.py 74 and spotify.py 253 write; `_cover_for` (web_app.py 182-194) has a third spelling of the old alphanumeric-only cover name.
- To #223 (engine core): `_check_health` imports `maintenance.versions` (coordinator.py 418-421), the #130 call; `process_all` takes `max` of the lane codes, so "failed" (1) ranks below "partial" (2); the default provider list (369).
- To #226 (web UI): the History row needs the unavailable count (#247); event-type coverage test (#244); `linkStatusFromCode` and `finishLive` carry their own status words; `done` events carry a `reason` the page ignores; the failed-report search URLs are built in two places.
- To #222 (Spotify path): maintenance.py 168 and spotify.py 253 both spell `spotify-set-aside`.

## Looked at and left alone

- **`BasicAuth` as a plain ASGI class** (web_app.py 56-93): the docstring says why (`@app.middleware` buffers the SSE stream). Its flaws are known (#143-#145).
- **`_safe_path`** (web_app.py 123-138): the docstring tells the incident (`..` served `.env`) and tests cover it. The remaining hole (dot-folders) is #146.
- **The SSE read loop polling every 0.2 s** (web_app.py 441-466): cheap, simple, no Condition to get wrong; the keepalive arithmetic (75 ticks = 15 s) matches its comment. Per-tab cost is #159's concern, not this loop's.
- **EventBus two lanes, chunked trimming, `bisect` cursor** (event_bus.py 40-105): the module docstring explains why, and `read` merges the lanes in order correctly. The head-loss at the cap is #156.
- **Singleton `JobManager` and its reset in tests** (job_manager.py 41-62, tests/conftest.py): deliberate, one job at a time is the design (docstring). The manual `_instance = None` in two job-manager tests (42, 55) is the reload being tested.
- **`complete_job` letting the cancel flag win** (job_manager.py 174): deliberate, but see #154 for the "stopped at the very end" case.
- **`WebProgress` taking its own lock for task counts** (web_progress.py 21-22): lanes run in threads.
- **Logger name `job_<id>` and a second `StreamHandler`** (web_app.py 212-217): the leak is #149; the second handler writes the same lines to the server's own console.
- **`parse_link_counts` shared by the saved list and the live preview** (web_app.py 151-162): its docstring says the preview must never disagree with what a job picks up; a good link, not a hidden one.
- **`render_template` comment about the `name` collision** (web_app.py 113-120): incident comment, kept.
- **`maintenance.cleanup` leaving `spotify-set-aside` alone** (168) and the one-day guard on `.webm` / `.webp` (150-162): comments name why. The other branches missing the same guard is #128.
- **`versions()` normalising `2026.08.19` and `2026.8.19`** (maintenance.py 52-54) and the `uv pip` fallback (85-99): each has a comment with the reason.
- **`YTDLP_SPEC` carrying the same extras as pyproject's `yt-dlp[default,curl-cffi]`** (maintenance.py 21): the same extras by design (the comment says this one package may move ahead of the lock). Spotdl's environment gets the bare `yt-dlp` because it has its own pin.
- **`-i` / `-o` overriding the positionals in main.py** (22-33, 63-67): two ways in, kept on purpose for old scripts.
- **tests/test_web.py holding the notify and BasicAuth tests**: they sit near the routes that use them; no cost to moving later, no reason now.
