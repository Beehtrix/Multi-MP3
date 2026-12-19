---
name: mmp-research
description: "Overnight research run: map the whole project, brainstorm on its own first, research competitors, audit every screen for AI slop, audit code/security/perf/docs, and file every finding as an evidence-backed GitHub issue labelled awaiting-maintainer-decision, with a ledger, a resumable STATE.md and an index issue. Paced by the 5-hour and weekly limits like the sprint: pauses near the limit and resumes after the reset. Use for 'deep research', 'overnight research', 'find everything that could be fixed or added', 'audit the whole app and file issues'. Changes no app code."
---

# Overnight research

Find everything that could be fixed, added or changed, and file each finding as an issue the maintainer decides on.
**Research and issue-writing only.** The helper is `research.mjs` in this folder (`node .claude/skills/mmp-research/research.mjs <cmd>`).

<!-- shared -->

## In this repo

- **Never:** start a full-library download (CLI, Docker or the web UI's Download button), touch the owner's `downloads/`, `_removed/` or `- backup` folders, or edit `links.txt`. A network check (a real resolve) is at most a few tracks into a scratch folder with its own links file, and said in `DECISIONS.md` first.
- **Local server, on the demo library only** (the repo is public: no screenshot or issue may show the owner's real library). Seed the made-up library, then start the server on it on **8081** (8080 is the owner's, 8082 a redesign round's):
  ```powershell
  .venv\Scripts\python -X utf8 .claude/skills/mmp-visual-redesign/demo/seed_demo.py "$env:TEMP\mmp-demo-research"
  $env:OUTPUT_DIR = "$env:TEMP\mmp-demo-research\downloads"; $env:LINKS_FILE = "$env:TEMP\mmp-demo-research\links.txt"
  .venv\Scripts\uvicorn web_app:app --host 127.0.0.1 --port 8081
  ```
  Its own folder, so a redesign round re-seeding `%TEMP%\mmp-demo` never pulls the library from under the run. Start it in the background and stop it with TaskStop by its task id. A fresh worktree needs `uv sync --extra web --extra dev` first. The demo library, the Live tab mid-run (`demo/live.js`) and how each of the fourteen states is reached are in the redesign skill's "In this repo" (`mmp-visual-redesign/SKILL.repo.md`); `scripts/layout.config.mjs` and `capture.steps.js` there take `BASE=http://127.0.0.1:8081`.
- Screenshots: the whole set in one go is the redesign skill's capture (`BASE=http://127.0.0.1:8081 OUT=.research/screens RUNS=<scratch> node .claude/skills/mmp-visual-redesign/scripts/capture-gen.mjs`, then `capture-run.sh <scratch> desktop` and `… mobile`): every tab, a playlist open in Live, the run log, the Library searched, the failed report, the Reset all dialog, History, System and the playlist page, dark and light, at 1280/1440/1024 and the phones 390/375/320/768. A single shot: `playwright-cli -s=<name> open http://127.0.0.1:8081/`, `resize 1280 800` / `resize 390 844`, dark and light (`prefers-color-scheme`); name files `<page>-<width>-<dark|light>.png`. A look finding that a redesign round in `design-archive/` already covers links that round rather than getting its own mock-ups. The Impeccable detector (command in CLAUDE.md, "Verification") must report 0; anything it finds is a finding.
- Cheap whole-repo sanity check: `.venv\Scripts\python -m pytest -q`, ruff and mypy as in CLAUDE.md; a failing check is itself a finding.
- Labels: the research set plus the `platform:*` (engine, spotify, soundcloud, youtube, web, tooling) and `area:*` labels that exist (`gh label list`).
- Product rules, filed as decisions, never as bugs: names and tags for Apple Music (`(0001) Song.mp3`, title is the song's name, TSOT for order, even loudness); never lose an existing file; spotdl stays in its own venv and is never imported; no emoji in UI chrome.
