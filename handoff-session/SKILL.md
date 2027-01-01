---
name: handoff-session
description: End-of-session wrap-up before clearing context on a long build session. Tidies the working tree, updates documentation, runs /compound, creates final PRs, delivers a session debrief with epic progress bar to re-ground the user, then writes a handoff file and a one-line prompt for the fresh session. Use when the context window is getting heavy, at a junction point in a large build, when the user says "clear context and continue", "wrap up this session", or asks for a handoff prompt or progress summary.
---

# Handoff Session: Tidy → Docs → Compound → PRs → Handoff

Lands a session cleanly so work continues in a fresh context window with zero re-litigation. The deliverable is a **handoff file** plus a **one-line prompt** the user pastes into the fresh session.

**Speed target: about 2 minutes.** The user is waiting to start the next session. Measured over 61 runs (Dec 2026): the work itself takes 1 to 3 minutes; every run over 5 minutes was a wait on CI. So:

> ⛔ **Never wait for a PR to merge or for CI to finish during a handoff.** Arm auto-merge, record the PR as "open, auto-merge armed", and make confirming it the fresh session's first startup step. No `sleep` loops, no `gh pr checks --watch`.

## When to Use This Skill

**Use it when:**
- The context window is heavy at a junction point in a multi-phase build
- The user says "clear context and continue" or asks for a handoff prompt or wrap-up
- A session is ending mid-workstream and a fresh session will pick it up

**Don't use it for:**
- Knowledge capture with no session switch (use `/compound`)
- A finished workstream with nothing to hand off (`/compound` + final PR)
- Mid-task pauses where context will survive

## Pick the path first

| Path | When | Steps |
|---|---|---|
| **Light** | Nothing to commit and no open branch of this session's: a design, planning, review or research session, or a checkpoint soon after an earlier handoff | 3 (memory part of `/compound` only, and only if there is a new ruling or lesson), 5, 6 |
| **Full** | The session changed files in a repo, or has unpushed or unmerged work | 1 to 6 |

Decide from one sweep (`git status --short` + current branch in each touched repo and worktree, open PRs of this session), not from recall.

## Core Principles

1. **Handoff comes last**: it cites PR numbers, commit SHAs and branch states that exist only after the earlier steps.
2. **The fresh session is blind**: decisions, rationale and "what's not up for debate" live only in this conversation. If it is not in the handoff file, a repo file or memory, it is gone.
3. **Leave nothing uncommitted**: every repo and worktree touched ends pushed, worktrees parked. A PR still in CI is fine; uncommitted work is not.
4. **Handoff ≠ memory**: memory holds durable facts (`/compound` updates it); the handoff holds the immediate next move and this-session context. Point, don't duplicate.
5. **State what is true now, not what will be**: an armed PR is "open, auto-merge armed", never "merged".

## Workflow

Do the whole wrap in the main session; it is a handful of calls. Batch independent commands into one call.

### Step 1: Tidy Up

In each touched repo/worktree: `git status --short` and `git branch --show-current` (verify before ANY git op; sibling sessions move HEAD).

- **Scratch files** (screenshots, repro files, one-off scripts): delete, or move to the scratchpad if still needed. Never leave them untracked in a repo.
- **Stray debug code**: grep the session's diff for `console.log` / `debugger` / commented-out blocks.
- **Dev servers** you started: stop them unless the handoff needs them running.
- Anything uncommitted on `main` moves to a branch.

### Step 2: Update Documentation

Only what this session made stale or necessary:

- Plan docs or design briefs that no longer match what was built: update or mark superseded.
- New pitfalls or patterns: leave for `/compound` to route; don't double-write.
- A session with many locked decisions: put them in the plan doc (or a brief beside it) so the handoff points there instead of inlining them.

### Step 3: Run /compound

Invoke `/compound` (non-interactive mode). It handles the lessons doc, INDEX gates, memory, shared-facts check, pruning and the skills sync. The handoff links to what it wrote. If its report recommends new guards (compound Step 11), pass that section and its kickoff prompt on to Dave whole; it is its own session, not part of the handoff.

Its docs PR is armed and left: do not wait for it (see the ⛔ rule above).

### Step 4: Final PRs

- Commit remaining logical units separately; push every branch.
- Open a PR for each ready branch and arm auto-merge the project's way (RO-bot app: `npm run pr:automerge -- <num>`). A PR that falls under the project's ask-first rules is left un-armed and goes in "Open questions for Dave".
- Tests: rely on CI unless the project rulebook requires a local gate before a push. Say in the handoff which suites ran locally on the final state, if any.
- Park each worktree and release its claim right after the push (the project's own recipe); parking does not need the merge.
- If `/compound` wrote memory entries that name a branch, add the PR number now.
- Record every PR number with its state as read just now: merged / open, auto-merge armed / open, needs Dave / draft.

### Step 5: Session Debrief (for the user, in chat)

Plain chat, short. This serves the human, who may be dozens of clears into a multi-day epic.

**1. Accomplished this session**: 3 to 6 bullets, outcome-focused plain language ("parts dashboard now filters by status", not "refactored useRoList"), each anchored to a PR or commit.

**2. Where we are in the epic**: derive it from the governing artifact (the plan doc, or the project memory entry), NOT from recall. Progress bar plus phase list:

```
Epic: RO platform enhancements   [██████░░░░] 6/10 phases
✅ P0 status anchor model        (#480, merged)
✅ P1–P3 …                       (#482–#489, merged)
🔄 P4 column config              (#506 open, auto-merge armed)
⬜ P5 audit trail
⬜ P6 plan net-new projects
```

**3. Drift check**: one or two sentences. Is the planned next task still the right next move, or did this session change the picture? Name any fork the user should choose on purpose.

**No governing artifact** for a multi-session epic: create one now (a project memory entry with the phase list and status) and keep it current on every wrap. A stale bar is worse than none.

On the Light path, when an earlier debrief in this same conversation still holds, give only what changed since.

### Step 6: Write the Handoff

**Verify before you write.** Run the read-only startup commands yourself (`git branch --show-current`, `git status --short`, PR states) and write from the *actual* output, never from memory. Confirm every cited file path exists, and that every cited function, file location or doc section is on `origin/main` (`git grep -n <name> origin/main -- <path>`): one that lives only on a parked or unmerged branch is named WITH that branch. (Three handoffs in Dec 2026 to Jan 2027 cited code in the wrong place.) Never write a PR number you have not just read back.

**One file, one home.** Write the handoff to the workspace root's `handoffs/` folder, which sits outside every repo so nothing shows as untracked:

`<workspace root>/handoffs/<YYYY-MM-DD>-<workstream>[-b, -c…].md` (RO-bot: `/Users/davidsonders/ro-bot/handoffs/`)

A later handoff for the same workstream on the same day starts from the previous file: copy it, then rewrite State, PRs and Next task from the fresh verification, and re-check every other section still holds.

**Do not paste the handoff into chat.** End the message with the one line the user pastes into the fresh session, in a fenced block:

```
Read /Users/davidsonders/ro-bot/handoffs/2026-12-18-walkaround.md and continue from "Next task".
```

Template for the file:

```markdown
# Handoff: [workstream] — continuing from [date] session

## State
[2-4 sentences: what shipped this session, what's in flight, what's next.]
Epic position: [phase X of Y per <plan doc / memory entry>; cite it so the fresh session reads it]

## Startup sequence
- Work in [exact path / worktree recipe]; `git branch --show-current` → expect `[branch]`; if not, [recovery]
- Confirm these PRs merged: #[N], #[M] (`gh pr view <n> --json state,statusCheckRollup`). Still open with a failed check → fix it before anything else. Merged → delete the local branch once its upstream is gone.
- [dev server / env needed? exact command, or "none needed"]

## PRs
- #[N] [title] — [merged / open, auto-merge armed / open, needs Dave: why / draft]

## Locked decisions (do not re-litigate)
- [Decision] — because [one-line why]

## Next task
[The single next concrete action, precise enough to start without questions.
File paths, plus the pitfalls / lessons-learned entries to read first.]

## Do not touch
- [Parked worktrees / sibling-session branches / stable infrastructure]

## Open questions for Dave
- [Anything that must be confirmed before coding, or omit the section]

## Pointers
- [Plan doc, lessons doc from /compound, memory entries updated]

## If this handoff is wrong
The moment you find something here that is wrong, out of date or missing (you had to re-derive it, or ask Dave), append one line to `<handoffs folder>/FEEDBACK.md`:
`<date> | <this file's name> | wrong / stale / missing | <what, in one sentence>`
```

**A harness or helper script the next task needs** (a mocked-page harness, a driver, a capture script): the handoff names its folder in a durable place (never a session scratchpad), the port and the tree it serves, every hard-coded path or port the next session must change, and what the mock leaves switched off or unanswered. Run its start command once before writing, and write what you saw. (Four handoffs in Dec 2026 pointed at a harness that needed a fix the handoff did not name.)

Trim empty sections. If the session produced mockups or other visual sources of truth, tell the fresh session to open them (path given) before coding UI; text descriptions of visuals are fragile.

### Step 7: Close the feedback loop (only if THIS session started from a handoff file)

`<handoffs folder>/FEEDBACK.md` is the record of how well handoffs work. One call, a few seconds:

1. If this session logged nothing for the handoff it received, append its line now: the gap you remember hitting, or `<date> | <file> | clean |` when it needed no correction. A "clean" line is data too; never skip it.
2. Read the lines not yet marked `→ fixed`. The same KIND of gap three times (for example: a PR state that was wrong, a missing worktree recipe, a decision that got re-asked) means the skill has a hole: edit this skill's template or steps to close it, append `→ fixed <date>` to those lines, sync the skills repo, and say so in one debrief line. No ask needed; it is a small, reversible edit.
3. Fewer than three of a kind: leave them.

## Success Criteria

- [ ] Session started from a handoff → its line is in `FEEDBACK.md`, and any three-of-a-kind gap was fixed in this skill
- [ ] Whole wrap ran without waiting on CI or a merge
- [ ] `git status` clean in every touched repo/worktree, worktrees parked (or the intentional exception is named in the handoff)
- [ ] `/compound` ran (Full path), or its memory part where there was something to save (Light path)
- [ ] Branches pushed; every PR listed with a state read back just now; un-merged ones are in the startup sequence
- [ ] Debrief in chat: accomplishments, epic bar from a durable artifact, drift check
- [ ] Handoff file in the `handoffs/` folder, written against verified state, with startup sequence, locked decisions, one next task and epic position
- [ ] Message ends with the one-line prompt naming the file's absolute path

## Troubleshooting

### Handoff is getting huge
Too many locked decisions to inline: they belong in the plan doc (Step 2); the handoff points to it with "read this first".

### Handoff or memory?
Matters beyond the very next session → memory (via `/compound`). Only needed to resume this workstream → handoff.

### The docs PR failed CI after the handoff was written
Expected to be rare, and covered: the fresh session's first startup step finds it and fixes it.
