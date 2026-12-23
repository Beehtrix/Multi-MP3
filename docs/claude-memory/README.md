# Claude's memory, one folder per person

Claude Code writes down what it should remember between sessions: how somebody likes to work, and decisions
that are nowhere else. It normally keeps those files in a folder on each computer, outside the repo. They are
here instead, so another computer gets them with a `git pull`. `<login>/MEMORY.md` is the list Claude reads at
the start of a session.

**This repo is public, and git keeps old versions.** Never a password, key, email address or private playlist
link. A rule everyone needs belongs in `CLAUDE.md`, not here.

## Setting up a computer

1. Pull, so the folder is there. If `~/.claude/projects/<this project>/memory/` holds files that are not here,
   copy them in.
2. In `.claude/settings.local.json` (never committed: the path is this computer's own), add this, with the
   real path to the repo:

   ```json
   {
     "autoMemoryDirectory": "~/Desktop/Multi-MP3/docs/claude-memory/<your login>"
   }
   ```

   It has to start with `~/` or be a full path. A relative one is not accepted, which is why this can't be one
   shared setting.
3. Start a new session and ask Claude where its memory is.

What Claude remembers is then a change in the repo like any other: it goes with the next commit, and the other
computer has it after a pull. Pull before starting on the other computer, so the two don't change the same file
apart. A sprint adds memory changes to the commit it is making, because `start` and `finish` refuse uncommitted files.
