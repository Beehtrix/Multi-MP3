---
name: sprint-handoff-2026-12-22
description: "State of the board on 2026-12-22 and what the first sprint on the second PC must know; read before its first issue"
metadata:
  type: project
---

On 2026-12-22 the owner set up a second PC to run `/loop /mmp-sprint keep going`. No sprint was running and no PR was open, so that sprint starts fresh. What the board doesn't show by itself:

- **The 178 issues labelled `awaiting-maintainer-decision` are already decided**, despite the label. Each has a "Decided" comment with the chosen option (2026-12-19: the backend ones by Claude on the owner's delegation, the rest by the owner). The picker lists them as "Claude's part of a shared issue". When nothing in one still needs a person, build it completely and `finish` it; don't `handoff` it or ask again.
- **#222 to #226 (the untangle passes) are done.** Every box is ticked and the logs are in `docs/decision-logs/` on `main`. Don't redo them: check that, then `skip` each with that reason so the owner can close it.
- **#165 stops git tracking `links.txt`.** The laptop has uncommitted edits in that file, and pulling the change there can delete it or be blocked by it. Say at the top of the PR that the owner must copy `links.txt` somewhere safe before pulling. That issue is the one exception to never committing `links.txt`.
- #5, #6, #7 and #8 wait for a real download run or the iPhone.
- The design picks are in `design-archive/2026-12-18-web-ui/DECISIONS.md` (A · Tidy, built under #257) and `design-archive/2026-12-20-new-screens/DECISIONS.md` (eight new screens).
- The research run filed these as the ones that can lose or overwrite a song: #87, #88, #75, #89. #142 lets any web page reset the library through the server.

**Why:** the board's labels alone would make a sprint hand back decided work, or repeat finished passes.

**How to apply:** check each point against the issue, since the board moves on. Delete this file once the first sprint's PR is merged. Related: [[ask-before-commit-push]].
