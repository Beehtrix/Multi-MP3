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
- Local server: `.venv\Scripts\uvicorn web_app:app --host 127.0.0.1 --port 8081` (8080 is the owner's), awaited with a 12-second timeout so it moves to the background; stop it with TaskStop by its task id. A fresh worktree needs `uv sync --extra web --extra dev` first.
- Screenshots: `playwright-cli -s=<name> open http://127.0.0.1:8081/`, the index and a playlist page, `resize 1280 800` / `resize 390 844`, dark and light (`prefers-color-scheme`); name files `<page>-<width>-<dark|light>.png`. The Impeccable detector (command in CLAUDE.md, "Verification") must report 0; anything it finds is a finding.
- Cheap whole-repo sanity check: `.venv\Scripts\python -m pytest -q`, ruff and mypy as in CLAUDE.md; a failing check is itself a finding.
- Labels: the research set plus the `platform:*` (engine, spotify, soundcloud, youtube, web, tooling) and `area:*` labels that exist (`gh label list`).
- Product rules, filed as decisions, never as bugs: names and tags for Apple Music (`(0001) Song.mp3`, title is the song's name, TSOT for order, even loudness); never lose an existing file; spotdl stays in its own venv and is never imported; no emoji in UI chrome.
