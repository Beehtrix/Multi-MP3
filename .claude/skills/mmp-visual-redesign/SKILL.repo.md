---
name: mmp-visual-redesign
description: "This repo's method for redesigning any screen, flow, panel, animation or sound: capture today, audit, mock up two or three directions plus the original as live pages on the real thing, publish them side by side for the owner's pick, refine, record every passed-over option, then build in verified sections and sweep for layout bugs. Use for any redesign, restyle, 'this looks off' or 'give me options for' request, and for layout bugs (things off screen, broken dialogs)."
---

# Redesigning a part of this product

<!-- shared -->

## In this repo

**The repo is public.** No capture, mock-up, comparison page or issue may show the owner's real
library: every picture comes from the made-up demo library below. Never `downloads/`, never
`links.txt` (the owner edits it constantly, often with uncommitted changes: never stage it), never
port 8080 (the owner's server), and never a real download.

### The design archive

`design-archive/<date>-<area>/` (tracked), one folder per round, with its `DECISIONS.md`, the
comparison page and `today/`. The rounds so far:

| Round | Area | Published page |
|---|---|---|
| `design-archive/2026-12-18-web-ui/` | The whole web UI: every tab, the playlist page, the dialog | https://claude.ai/artifact/PrPkpFUuPxtNYejtKuX83x (picked: A · Tidy) |
| `design-archive/2026-12-20-new-screens/` | Eight new pieces the backlog's decisions need (playlist page, matches, History, add link, first run, run bar, Run buttons, Live's ending), on A · Tidy; the standard pick page (`data.js`, `scripts/shoot.mjs`) | https://claude.ai/artifact/J155EXx9AWcJ9deJdjJz41 (picked: Claude's pick on all eight) |

### Read first

- `CLAUDE.md`: "Design system" and "UI rules" (the settled calls, the banned list, the
  performance and accessibility rules every change keeps).
- `docs/design-audit.md`: the Impeccable and Hallmark audits behind today's look, what was fixed,
  and "What's working (keep these)".
- The last round's `DECISIONS.md` in `design-archive/`, before proposing anything for an area a
  round already explored.

### Settled: not reopened without asking the owner, with a reason

- **Tokens only.** Every colour is a `:root` variable in `static/style.css`, redefined for light
  under `prefers-color-scheme: light`; every pair at 4.5:1 or better in both themes.
- **One ice-cyan accent**, warm graphite neutrals; deliberately none of the provider brand
  colours. `--ok` / `--warn` / `--bad` only for state.
- **CLAUDE.md's banned list:** coloured side stripes, gradients, coloured glow shadows, hover
  lifts, `transition: all`, nested bordered cards, uppercase letter-spaced labels, eyebrows, "..."
  instead of "…", emoji or Unicode glyphs as icons in the UI (emoji belong in log lines only).
- **The Impeccable detector stays at 0 findings** (command below).
- Type: Bricolage Grotesque (headings, controls), system UI (dense lists), JetBrains Mono only for
  numbers and logs, all self-hosted in `static/fonts`. Icons: the inline Lucide-geometry sprite
  plus the real provider logos.
- Motion: only the in-flight track or playlist spins; `prefers-reduced-motion` stops it.
- A direction may propose changing any of these, but says so in writing as a "touches a settled
  call" risk, and the owner decides; it is never slipped in with a look.

### Sizes, themes, languages

- Desktop: **1280x800** (CLAUDE.md's own check), 1440x900, 1024x640.
- Phones, opened as real touch phones: **390x844** (CLAUDE.md's own check), 375x667, 320x568,
  and 768x1024 (a tablet held upright, touch, so it runs with the phones).
- A mock-up round shows **1280 and 390**; the capture and the layout sweep cover every size.
- Themes: **dark and light**, from the system setting only (`prefers-color-scheme`; no toggle, no
  storage key). Emulate it: `page.emulateMedia({ colorScheme })`.
- **English only**: the app has no other languages and no string catalogue. No right-to-left pass.

### The demo server

```powershell
.venv\Scripts\python -X utf8 .claude/skills/mmp-visual-redesign/demo/seed_demo.py   # → %TEMP%\mmp-demo, rebuilt each time
$env:OUTPUT_DIR = "$env:TEMP\mmp-demo\downloads"; $env:LINKS_FILE = "$env:TEMP\mmp-demo\links.txt"
.venv\Scripts\uvicorn web_app:app --host 127.0.0.1 --port 8082     # in the background; stop it by its task id when done
```

- **Ports: 8082** for a redesign round, **8081** for a research run, never 8080.
- `seed_demo.py` writes a made-up library through the app's own `StateStore`: 8 playlists over the
  three providers (failed, unavailable and pending tracks, songs removed into `_removed/`, an
  accented name "Café Électrique", a very long name, a playlist with no folder yet), a folder with
  no record ("Old Mixtape 2019"), covers, five past jobs in History, and placeholder MP3s ("ID3"
  and zeros in an NTFS-compressed folder: about 2 GB of apparent size for 3 MB of disk). It
  refuses any folder that holds the real library or that it did not make.
- Health check: `curl -s http://127.0.0.1:8082/api/library` lists the nine demo playlists.
- `demo/live.js` draws the Live tab mid-run without a run: it feeds made-up events through the
  page's own `handleLiveEvent()` (five playlists: one done, one downloading with a failure, one
  finished with three gone at the source, one rate-limited with a YouTube match, one queued with
  the long name). The caller must first route `/api/status` to `{running: true, current_job_id:
  'demo-live', …}` (`window.MMP_DEMO_STATUS` is the whole body) and answer
  `/api/jobs/demo-live/events` with an empty 204, then `addScriptTag` it and call `mmpDemoLive()`.

### Reaching a state

`scripts/capture.steps.js` and `scripts/layout.config.mjs` reach the same fourteen states; reuse
their calls:

| # | State | How |
|---|---|---|
| 01 / 02 | Links (full page / first screen) | `/#links`, wait for `#link-list` to fill |
| 03 | Links, text editor open | click `#raw-editor summary` |
| 04 | Live mid-run | the two routes above, `/#live`, wait for `attachedJobId === 'demo-live'`, then `live.js` |
| 05 | Live, a playlist open | click GYM ROTATION's `button[aria-expanded="false"]` in `#provider-accordion` |
| 06 | Live, run log open | click `.run-log summary` |
| 07 | Library | `/#library`, wait for `#file-list` |
| 08 | Library, failed report | click `#btn-report` (`#failed-report` shows) |
| 09 | Library, searched | type `mix` into `#lib-search` (a Library row has no expander: its tracks are on the playlist page) |
| 10 | Library, Reset all dialog | click `#btn-reset-all`, wait for `dialog[open]`; **never press OK**: close it with `dialog.close()` (Cancel) |
| 11 | History | `/#history`, wait for `#history-list` |
| 12 | System | `/#system`, wait for `#sys-facts` |
| 13 / 14 | Playlist page, short and long name | `/playlist/GYM%20ROTATION`, `/playlist/<the long name, encoded>`, wait for `main` |

### The checks

After every section, and before a round's mock-ups are called done:

```powershell
.venv\Scripts\python -m pytest -q
.venv\Scripts\python -m ruff check src/ main.py web_app.py tests/
.venv\Scripts\python -m mypy src/ main.py web_app.py --ignore-missing-imports
.claude\skills\impeccable\scripts\impeccable.cmd detect --json templates/index.html templates/playlist.html static/style.css   # must be 0
node .claude/skills/mmp-visual-redesign/scripts/layout-sweep.mjs        # the demo server on 8082
```

Then look in a browser at 1280 and 390, dark and light. Lighthouse accessibility stays 100.

### Strings

English only, no catalogue: the strings live in `templates/index.html`, `templates/playlist.html`
and `web_app.py`'s error details. The vocabulary is the UI's own: playlist, track, song (on the
playlist page), Links / Live / Library / History / System, Resume, Retry failed, Check for new,
Reset, "gone at the source" (unavailable), "Rate-limited". "…" never "...".

### Traps this codebase has sprung

- **Only the hash changes between tabs.** `page.goto('/#library')` from `/#live` does not reload,
  so state from the faked Live run (the "Downloading" pill, a disabled Reset all) leaks into the
  next shot. Go through `about:blank` first (both configs do).
- **Ellipsised titles read as text-on-text** in the sweep (`.song-title` beside `.song-size`,
  Live's `.pl-name` beside its counter): the sweep measures the whole text run and does not clip
  by the element's own `overflow: hidden`. Looked at: the cut is clean. They are in `noise`.
- **The skip link** (`a.skip`) sits at -999px until focused: by design, in `noise`.
- **Sparse placeholder files don't stay sparse on the owner's PC** (something fills the holes
  within about ten seconds): the seed compresses its folder instead.
- **A capture can stall** when other browser jobs (an axe sweep, measuring scripts) hit the same
  demo server at once: the first light-phone run stopped after four shots and never moved again;
  re-run alone it passed (56 shots, 0 failures). If no new shot lands for a minute, stop that run
  and re-run its one script from its own folder.
- **Data never goes through `innerHTML`** (CLAUDE.md, UI rules), in a mock-up's renderer too when
  it is copied into the product.
- Per-event work in the Live tab is O(1): a direction that redraws the whole list per event is a
  performance risk, said in its facts.

### Agents and scripts this repo added

- `demo/seed_demo.py`, `demo/live.js`: the demo library and the Live tab mid-run (above).
- `scripts/capture.config.mjs`, `scripts/capture.steps.js`, `scripts/layout.config.mjs`: this
  repo's sizes, themes and fourteen states, for the shared capture and sweep.
- `.claude/agents/mmp-today-capture.md` (this repo's server and states filled in) and
  `mmp-visual-qa.md` (it runs `layout-sweep.mjs` with `layout.config.mjs` above).
