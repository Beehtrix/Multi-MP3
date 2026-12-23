---
name: ask-before-commit-push
description: Always ask for confirmation before running git commit or git push — never do it unprompted
metadata:
  type: feedback
---

Do not `git commit` or `git push` without asking first. Summarise the change
and wait for explicit approval, even when the work is finished and verified.

**Why:** The user wants to decide what lands in their repo and when. Earlier in
this project I committed and pushed at the end of each fix without being asked,
and they told me to prompt them instead.

**How to apply:** Finish and verify the work, then describe what would be
committed (files, and what the commit message would say) and ask. Only run the
git commands after they say yes. Explicit instructions like "commit and push
this" still count as approval for that one action — it does not carry over to
later changes.
