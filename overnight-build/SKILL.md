---
name: overnight-build
description: Autonomous overnight build of GROOMED RO-bot backlog cards: durable brief, parallel Opus agents in worktrees, green-means-merge, morning ledger. Use when Dave says "run overnight-build" or "build these overnight".
---

# Overnight Build: Unattended Multi-PR Run from a Groomed Brief

Executes a batch of groomed work items overnight: one durable brief on disk, one build
agent per workstream in isolated worktrees, auto-merge on fully green checks, and a
morning ledger Dave reviews **before republishing** — the deploy button is the human gate,
not the merge button. First validated 2026-08-25 (P1 batch: 8 PRs, #1555–#1564).

## When to Use

**Use when:**
- Dave asks to run groomed items overnight / unattended ("run overnight-build", "build while I sleep")
- Multiple independent workstreams are fully groomed and the pipeline shouldn't wait for approvals

**Don't use for:**
- Ungroomed work — grooming (interview → locked rulings) is a PREREQUISITE, done in normal
  conversation first. An overnight run without rulings guesses, and guessing is the failure
  mode this skill exists to prevent.
- A single daytime PR (just build it) or iterative refinement (`/lab`).

## Core Principles

1. **The brief is the contract.** Every ruling written verbatim into a file on disk before any
   agent launches. The run must survive session death, account resets, and agent crashes.
2. **Merge ≠ deploy.** Nothing reaches a customer until Dave republishes on Replit. That is
   why green=merge is safe: the human gate moved to the deploy boundary.
3. **An un-ruled decision parks the PR** — regardless of how green it is or what category it's in.
4. **Park, don't guess.** Ambiguity goes in the PR body and the ledger, never into code.
5. **Fable manages, Opus builds.** The manager session briefs, triages, probes, and reports;
   it does not write feature code.
   **Every agent brief opens with this constraint, verbatim:** "NEVER `cd` in a Bash command — every command uses absolute paths (`git -C /abs/repo …`); a `cd` + relative path raises a permission prompt for Dave even under bypass mode." And tell Dave in one line, before launching, that helper agents may raise read-only permission prompts that are safe to approve (memory `feedback_no_cd_in_subagent_bash`).
6. **Paid reviews are budgeted.** Codex rounds cost money; the triage rules below decide when
   to spend another one.

## Merge Policy (Dave's ruling, 2026-08-25 — applies to overnight-build runs only)

- **Green = merge**, sensitive categories included (auth, schema, permissions), PROVIDED the
  PR implements only groomed rulings. Arm `npm run pr:automerge -- <n>` on every PR (the guarded wrapper, app #2404: refuses a feature-branch base, a conflicting PR or a draft; never bare `gh pr merge --auto`).
- **Parks regardless of green:** any PR carrying a decision the brief didn't cover.
- **Hard floor — never auto-EXECUTE overnight, even if the code merges green:**
  1. Anything that RUNS against production data (backfills, migrations, bulk deletes —
     merging the script is fine; executing it waits for Dave)
  2. Pricing / billing changes
  3. Destructive or irreversible operations
  These aren't reviewable-by-revert; a bad one is already spent.
- **Auth / login and org-isolation PRs still run `/pre-push-mirror` before their first push** —
  ONLY those two domains (Dave, 2026-09-04: the 9/5 audit found no measurable round reduction
  from the mirror on size-matched PRs, so it's kept where a miss is a security hole, not as a
  blanket step). Green=merge changes who approves, not how carefully we build.
- **Morning gate:** Dave reviews the ledger (below), reverts anything he dislikes (cheap —
  nothing is deployed), then republishes. Daytime/normal sessions keep CLAUDE.md RULE #7
  unchanged — this policy is scoped to overnight-build runs.

## Workflow

Make a todo list and work through it.

### Step 1 — Preflight
- **Sweep the grooming board first** (groom skill SOP 1 — account check, then `read_db` the `rulings` and `notes`
  collections of the board named in BACKLOG.md's header): file every ruling ⛔-verbatim into BACKLOG.md (an item ruled
  on the board may be Queued-ready without ever being ruled in chat), land it on `origin/main`, then delete the swept
  docs. A staged note is a QUESTION — it holds its item back from the run until answered in the frames; a held item
  ("let's talk", `HOLD` in `decisions.py`) is never taken by the run.
- Confirm every workstream is groomed: each open question has a ruling. If any remain, STOP
  and finish grooming in conversation — do not launch.
- Spend headroom: warn Dave if a recent run hit the usage cap (agents die silently on it).
- Keep the machine awake: `nohup caffeinate -dis >/dev/null 2>&1 & disown` (verify with `pgrep`) — `-i` alone does NOT stop lid/system sleep (2026-08-30: the machine slept 30 min in, killing all 4 agents mid-turn). Lid stays open. **Sleep recovery:** agents die with context INTACT — SendMessage each one "the machine slept; re-orient from disk (`git status`/`log` in your tree), continue" instead of respawning; all 4 resumed cleanly.
- **`ListAgents` first — a BUSY sibling session on this machine is a collision, not background noise.** Message it before
  writing the brief: which items and files it holds, which worktrees it has claimed, and who owns `BACKLOG.md`
  tonight (one docs PR per session, sequenced — the second rebases). **Release verification no longer needs that
  hand-off** (2026-09-22): each PR's live-check section is its own file in `docs/release-verification/awaiting/`, so
  two sessions never touch the same hunk. 2026-09-11: the sibling had
  two PRs in flight, owned both docs files, and named its claimed pool trees; one message each way and nothing crossed.
- Decide parallel vs serial NOW: parallel agents need an un-isolated manager (see Step 3);
  if this session already entered a worktree, plan one agent running workstreams in sequence.
- Note which PRs will be review-first anyway (un-ruled edges you already know about).
- **Guardrails still due are auto-queued — no ruling needed (Dave, 2026-09-06).** Backstop only since 2026-12-31: `/compound` Step 11
  hands Dave a kickoff prompt for them, so first check for an open PR, a branch or a live session already building one. Run
  `python3 scripts/review-economics.py --since <last run date> --guardrails --guardrails-json <scratchpad>/guardrails.json`
  (read-only; ~2–3 min; run in background). Every `LESSON` (a lesson doc at ≥3 hits with `guard=none`) and
  every `CLASS` (one Codex finding class on ≥3 PRs) becomes ONE Queued card in the brief with the standing
  ruling written in: "⛔ Dave 2026-09-06: guardrail work is auto-approved — build without grooming." Scope of
  such a card = the smallest code guard that makes the mistake impossible or fails CI on it (a helper that
  is the only way to do the operation, or a `check:*` script with probe fixtures), plus setting `guard=` on
  the lesson's recurrence line and shrinking its INDEX row to a pointer. A `LESSON-NOLINE` is a docs
  fix, not a guardrail — stamp the line in the same run. Dave still sees the list in the ledger (Step 5).
- **Prove the rulings are on `origin/main` by CONTENT, not by PR number** (2026-09-08: the handoff said "Queued on #1890, merged" — #1890 had auto-merged only the branch's FIRST commit; the 12 ruling commits pushed afterwards sat on the closed PR's branch). `git show origin/main:docs/overnight/BACKLOG.md | grep -c '⛔ RULED'` for each key; if a ruling is missing, `git log origin/main..origin/<groom-branch>` and re-land the tip as a fresh PR before briefing (memory `feedback_branch_commits_after_pr_merge_go_nowhere`).
- **Cross-check §Queued against merged PRs** before writing the brief: `gh pr list --state merged
  --limit 40` and grep each Queued heading's key phrase against merged titles. A groom-pass doc PR
  can silently RE-INTRODUCE sections a ledger PR removed (#1603 relisted four items #1593–#1596
  had shipped; two agents launched on them, 2026-08-27). The BACKLOG is the source of rulings,
  not of ship state — git is.

### Step 2 — Write the durable brief
- Source of items: `docs/overnight/BACKLOG.md` in the app repo — consume the **Queued** section
  only (Queued = every question carries a ⛔ ruling). After the run, remove shipped items in a
  doc commit; git history is the archive.
- Copy `templates/brief-template.md` → session scratchpad (`overnight-<date>-brief.md`).
- One section per workstream: the rulings VERBATIM (mark each ⛔ don't-re-decide), files/
  lesson-docs to read, sensitivity notes, merge instruction per PR, prod-verify sentinel.
- **Size the PRs in the brief, not in the agent's head: ~800 non-test changed lines is the cap
  per PR** (CLAUDE.md RULE #7; 9/5 audit — blockers scale with lines at every size, ~1 per 900,
  and PRs ≥800 lines were 36% of PRs but 76% of blocking rounds, while <100-line PRs passed
  first try 94%). A workstream that will exceed it is split HERE into separate PRs with named
  seams (server model → client → follow-ups), each independently mergeable. The agent reports
  `git diff --stat` before its first push; over the cap = split before pushing, not after a
  block. Stacked children still get no Tests/Codex until retarget (Step 3) — budget for it.
- Header rules come from the template — don't retype them.

### Step 3 — Launch build agents
- One Opus agent per workstream (`Agent` tool, `model: "opus"`), prompt built from
  `templates/agent-prompt-block.md` + a pointer to the brief section. Agents READ the brief
  file; the prompt stays short.
- Parallel only when file territories are disjoint; overlapping territories = ONE agent,
  sequential PRs, never stacked (Dave 2027-01-01): the next one stays a LOCAL branch and is pushed
  only after the one before it merges (`git rebase --onto origin/main`). **Stacked child PRs get NO Tests/Codex
  while their base is the parent branch** (`pull_request: branches: [main]`), and the parent's
  squash auto-closes the child + clears auto-merge — so a child's first real review lands
  after retarget: budget a fresh Codex round for it (memory `reference_stacked_pr_actions_gotchas`).
- Worktrees per CLAUDE.md RULE #4: claim with `npm run tree:claim -- build-N <branch>` as its OWN call
  (never a hand-typed `mkdir .claim`; `HELD` / `NOT PARKED` = mint fresh), keep the token it prints, and
  release with `npm run tree:release -- build-N <token>`. Never the primary checkout. Never `git stash -u`
  in a claimed tree: it takes the untracked `.claim/` with it. **Manager shell hygiene:** a `cd <worktree>` inside any manager Bash command PERSISTS as
  the session cwd (subagents launched afterwards inherit the pin and `EnterWorktree` is refused) — end
  every worktree command with `cd <primary>` or run it as `git -C`.
- **Shared `.git`, moving base (2026-09-05, #1825 wiped MPI-9 off main, CI stayed green):** agents never
  `git reset --soft <remote ref>` to squash — squash via `rebase -i`/`--amend` on the branch's own history —
  and every push runs `git fetch origin && git diff origin/main...HEAD --stat` (three dots) IN THE SAME Bash
  call and confirms only the PR's files. A squash whose `--stat` deletes test files = stop the line
  (`git grep <sibling symbol> origin/main`). A pure revert of a safety change is un-mergeable by construction
  (Codex refuses it) — re-land in the same PR. Memory `feedback_no_reset_soft_squash_shared_git`.
- **Agent hygiene that bit 2026-09-05:** commit BEFORE any script that touches git (probe/eval scripts
  `git checkout` files — 3 uncommitted-fix wipes); long silent commands (eval, full sweeps, probe loops) trip
  the 10-min stream watchdog — background/tee; the scratchpad is SHARED — unique per-agent filenames
  (`pr-body.md` collision published the wrong PR body); jest in a `.claude` worktree tests the PRIMARY unless
  cwd is the tree (`npm --prefix <tree> run test -- …`); `cp` of `.env` into a minted tree is denied — symlink.
- **Agent hygiene that bit 2026-10-01 (DealerBuilt run):** a builder's LOCAL dev server booted with the prod `.env` runs the app's
  scheduled jobs against prod Firestore (`daily-index-sync` wrote `cleaned: 15` to TD1; the DMS poll was off only because its flag is
  unset locally) — brief UI builders to capture by DOM override on prod, or to start the server with the jobs disabled
  (`docs/local-dev-setup.md`); and the auto-mode classifier denied a subagent's `gh pr create` that carried a wrong `-R` repo flag
  ("Create Public Surface") — brief `gh pr create` with NO `-R`; a sibling session can take a pool tree between your check and the
  launch, so re-check the claim in the launch call and mint a fresh tree (symlink `node_modules` + `.env`, no install) on failure.
- **A run beside a live pass (2026-11-09, line tabs):** the builder may not touch TD1/TD2, the Simulators or prod, so it tests and
  screenshots on a mocked-route page (memory `reference_ro_page_mock_harness`; vite needs the worktree as cwd or the CSS is the
  primary's). That proves layout and client logic only: the ledger's "Not proven" lists every server writer by name. Any string the
  build LENGTHENS inside a one-line phone row is rendered at 390px with the longest realistic value before the PR merges.
- **Agent hygiene that bit 2026-12-17 (lines epic, 2 builders):** both armed `pr:automerge --force` because local
  `test:touched` was red from the TREE, not the change (the primary's `node_modules` was behind `package.json`, and a
  minted tree symlinked to it inherited that) — before launch, `ls <tree>/node_modules/<newest dependency in package.json>`
  for every tree and `npm install` the stale one (restore `package-lock.json` after: this Mac's npm strips `libc` lines);
  a builder that still needs `--force` names the failing suites and why. A "known limit" a builder lists on a
  lifecycle path (a late save, a retry, a cut) is the Codex P1 it will draw (#3521): brief it as "close it before the
  first push or stop and report". The heartbeat lists EVERY builder tree, not the first one launched.
- **One builder per PR when a PR carries UI plus its screenshot harness (2026-12-21, Smart video, 3 losses):** a builder given two or three such PRs ran out of context after the first and left an unreviewed draft each time. Brief ONE PR per builder; when the next PR starts from a pushed draft, the fresh builder is told to review that draft critically before building on it.
- **Agent hygiene that bit 2026-09-29 (Grid run, 9 builders):** `EnterWorktree` was REFUSED inside every subagent
  ("current working directory is the repository root") — brief builders to work in their claimed tree by absolute
  path (`git -C`, `npm --prefix`); two UI builders wrote the SAME test account's saved preferences at once and each
  "restored" the other's half-done state — give each parallel UI builder its own test account, or serialize any
  browser pass that writes user-level settings; every capture of a dashboard WAITS for money with a retrying
  assertion (a 2.5 s screenshot read $0 on all 131 rows and was reported as a bug); review fixes on a mid-stack
  branch and retargets go as MERGE-FORWARD + a normal push, never a rebase (a force-push was denied; memory
  `reference_stacked_pr_actions_gotchas`); when lane 1's first PR is review-gated, build the shared component its
  later PRs import in ANOTHER lane first, so something merges while the gate is closed.
- **Parallel is only possible if the MANAGER session is not worktree-isolated.** A session that
  entered a worktree (EnterWorktree / `.claude/worktrees/*` cwd) pins EVERY subagent's shell to that
  one tree — a second agent in build-2/build-3 fails every Bash call with "This session is isolated
  in the worktree … refusing to run" (2026-08-27 run 2: Agent B and its helper were dead on arrival).
  Decide in Step 1: (a) run the manager from the primary checkout (read-only for the manager; agents
  claim their own trees) when ≥2 disjoint workstreams justify parallelism, or (b) serialize all
  workstreams through the one claimed tree (5 PRs took ~3h serially — usually fine). Never let an
  agent route around the guard by entering another agent's live tree or spawning helper agents.

### Step 4 — Manager loop (triage rules)
On each agent report / Codex block:
- **"Dave reviews" in the launch prompt ≠ hold a green PR.** Under the overnight policy a Codex-clean
  PR whose rulings are all Dave's gets auto-merge ARMED even if the prompt labeled it Dave-reviews; only
  an un-ruled decision parks it (Dave, 2026-08-29: "If codex is clean… isn't the protocol… merge?").
- **A verifier/grounding feature or a client-value/clock FENCE = one Codex finding per input path.**
  #1655 took 17 rounds (facts/recommendation/cue × words/numbers/negation/clauses/sources), #1650 took
  12 (wall-clock fence patched 3× before the model was replaced by a server generation). On the FIRST
  block of that shape, stop patching the flagged line: enumerate the whole matrix (or replace the
  instrument) in one round — see app `docs/lessons-learned/video-batch-2026-08-28.md`.
  **An acceptance gate over an AI's RE-ORDERING of the tech's words is the worst case of this shape** (#1907, 2026-09-08: four rounds — unordered set → one rotation → contractions + subject reassignment → two unknown nouns, either can front — then Dave closed it): on the SECOND block, split the PR — ship the his-words-only fallback (subject-first, negations never dropped, the cap yields to a reversal) and close or park the acceptance path with Dave's one-word question; never spend a third round teaching a re-ordering rule the catalog cannot ground.
  **After the vocabulary is table-driven, a block on a NEW AXIS is a RULING, not a round** (#1966, 2026-09-11: r1/r2
  negation → a 29-word table + clause scan; r3 tense/mood — "Recommended repairs were completed" — a regex cannot tell an
  outstanding recommendation, so the PR parked with three options; Dave chose "accept as built"; r4 = the four sentences
  PINNED as accepted + a "Ruling" section quoting his words at the TOP of the PR body → the delta review read it as a
  design decision and passed first try). A source-text CONTROL-FLOW classifier (E1 #1968: window → enclosing/early-return
  → fire-time id + flag polarity) never converges — reshape to a HELPER that is the only way to do the operation and lint
  only for the bare call. Lesson doc: app `docs/lessons-learned/video-batch-2026-08-28.md` (the fence class, 6 hits).
  **Since #1827 (2026-09-05) a phrasing counterexample on the three heuristic-parser files
  (`mpi-voice-processor.ts`, `video-findings.ts`, `video-talking-points-job.ts`) is P2 —
  advisory, not a block.** Don't patch the regex for it; add the sentence to the eval corpus
  (`__tests__/eval/mpi-matching/run.ts`) and `npm run eval:mpi` is the gate. What still
  blocks there: fabrication on the primary AI path, control-flow loss/dup, org-scoping, crashes.
- **Real defect in groomed scope** → agent fixes the whole class, ONE re-push. Second block →
  agent stops; manager triages. **One carve-out (2026-09-22, #2156):** when the second block is a
  correctness defect the agent ITSELF introduced in round one, on a PR whose auto-merge is ARMED, the
  agent fixes it and pushes once more — shipping a known bug or parking a PR over its own slip are both
  worse — then a THIRD block disarms auto-merge and parks. Say so at the top of the PR comment and in
  the report; anything else on a second block still stops. "Whole class" = a CENSUS of every consumer of the derivation
  (grep the field/flag + every `resolveStage(`/`isTerminalStage(` in touched files), listed in
  the PR body with a verdict per site — not "every site I edited". #1595 claimed "closed as a
  class" twice and Codex found the un-edited consumer both times (4 rounds, one class).
- **Finding = an un-ruled decision** → park the PR with the question stated plainly; ledger it.
- **Finding sized by data you can get** → run a read-only Firestore probe (memory:
  `reference_firestore_readonly_probe_recipe`) and convert "can't size the population" into a
  decision with evidence. Read-only needs no permission.
- **~7 Codex rounds on one PR** → hand to a FRESH agent with a narrow brief; round-N agents
  self-report judgment decay and they're right. Also: deep permission/model rewrites generate
  their own review surface — next time, split the PR.
- **Last small Codex-endorsed finding at night** → hold it and batch with Dave's morning
  decisions (one paid round instead of two) UNLESS the PR is otherwise mergeable tonight.
- **Re-firing dropped gates** → only ONE close/reopen, after `gh pr view --json mergeable` reads
  MERGEABLE (events fired during UNKNOWN are dropped), then re-arm auto-merge. Every extra
  reopen = a duplicate Codex run on identical code, and a second run CAN return a different
  verdict (#1595: pass, then block) — it's a required check, so the stricter one stands.
- **Eval-gated PRs:** a PROMPT addition is a behaviour change — require a per-case differential on the CRIT
  cases (OLD / branch / branch-minus-prompt-hunk ×6), not just a green eval; a hand-rolled scorer must IMPORT
  the eval's assertion (a lenient re-implementation called a real regression "a flake"); never read the rounded
  "100%" — compare exact counts (2026-09-05: 209/210 printed 100% and passed).
- **~7 rounds → fresh agent** stays; also split when the reviewer finds a NARROWER escape each round on one
  predicate (both → fallback → numeric → spoken): define the vocabulary once, table-driven test.
- **Sentinel strings** → copy from the MERGED diff yourself, never from the agent's report (a curly
  ’ vs ' made a live deploy read as absent; 2026-08-27 an agent named a FUNCTION as its sentinel —
  minification mangles identifiers, so it read as "not live" — and another reported an object key
  "removed" that the merged diff still added). Valid sentinels: a user-visible string literal, a
  `data-testid`, or an OBJECT KEY (property names survive minification); confirm with
  `git diff <merge>~1 <merge> -- client/src | grep '^+' | grep <string>` before `verify:deploy`.
  Server-only literals need a curl, not a bundle grep.
- **A builder silent for 20 minutes with its PR red or unpushed is STUCK until proven otherwise** (2026-12-16, #3455: a
  builder sat 20 min behind a jest process that never exited, and Dave had to ask). "Waiting on its own background work"
  is not a status. Look: `git -C <tree> log -3` + `status`, `gh pr view <n>` head vs the tree's HEAD, and
  `ps aux | grep <tree>` for a test process whose CPU time is not moving. Kill the hung process; if the fix is already
  committed, `TaskStop` the builder, run `test:touched` yourself, push, and launch a fresh builder for the next item.
- **The manager is only woken by reports, so a stalled builder is invisible unless something wakes the manager.** At
  launch, start a heartbeat (CronCreate or a background loop, every 15 min) that prints, per builder tree: minutes since
  its last commit, its PR's head vs the tree's HEAD, and any test process older than 3 minutes with under 5 s of CPU.
  Cause found 2026-12-16 (app #3457): a small jest run of the esbuild render suites writes its results and never exits;
  killing it is harmless (the wrapper still reads the result file).
- **Agent transcript lost** (account reset, cap) → spawn fresh; the brief and working files
  on disk are the state. Never re-litigate rulings from memory.

### Step 5 — Morning ledger

**Morning review protocol (Dave's preferred flow, 2026-08-31):** after delivering the ledger, walk the needs-Dave items ONE at a time — a succinct briefing (user-visible before/after table, review state, what's baked in that he hasn't ruled) ending in ONE call with a rec; EXECUTE each ruling (merge/retarget/fix) before briefing the next item. A call about what a USER SEES (row copy, what a tick does, a state label, where a note renders) gets its mockup WITH the briefing, on a DISPOSABLE artifact page built from real captures — never as ledger prose and never on the grooming board; the page obeys the groom skill's writing principles 18–22 (⛔ Dave 2026-09-14: no provenance in labels, a rule is an actor·can/can't·action·condition sentence, one frame per distinct behaviour, one name per thing, nothing under a frame repeats it) (2026-09-05: "This case needs a mockup so I can see the full flow"; 2026-09-11: call 3 went out as text and Dave had to ask "show me the case with mockups (new disposable HTML, not the grooming board)"; the case page cost one turn once built — build it BEFORE the ledger); Dave then edits copy inline on the frame — redraw, mark the decision on the frame, and ship the copy as a follow-up PR. Stacked children retarget via `git rebase --onto origin/main <ORIGINAL fork point>` — after the parent was itself rebased, its branch tip is NOT the child's upstream (memory `reference_stacked_pr_actions_gotchas`).

**Every call in the ledger is self-contained and single** (2026-09-29: two of nine one-line calls drew "I need a clearer
explanation" — one named a mechanism, one bundled three unrelated sub-items): what the thing is in the app's words,
what a user sees today, each option as what the user would see, the rec; ONE decision per number (memory
`feedback_full_issue_in_chat`).

**The ledger leads with the interesting forks, not the approvals** (⛔ Dave, 2026-09-11, from Mollick's "interest"
point — "if agents make every interesting decision and leave people with the approvals, the exceptions, and the
failures, we will have automated the wrong half"). Any place a build resolved a REAL design fork by assumption — two
ways a user-facing thing could genuinely go, and the brief did not rule it — is pulled to the top as **Your calls**,
framed as the decision (the two ways, what a user sees under each, the rec), with its mockup. Merged-under-a-standing-
rule PRs, Codex rounds and hard-floor items are batched BELOW it. A ledger whose top section is a list of merged PRs
with the forks buried in PR bodies is wrong. Routine work under a standing rule keeps building without him.

Produce the debrief from `templates/ledger-template.md`: bottom line first; one plain-language
line per merged PR (what a user sees before/after) + `git revert -m 1 <sha>` command; parked
PRs with their question reduced to a one-word-answerable ask; hard-floor items awaiting
execution; a **Guardrails** line — which due items were built this run, which are queued for the
next (from Step 1's `--guardrails` output; informational, never a question for Dave); then the
checklist (republish → smoke → sentinels → kanban → fixtures cleanup).
Dave reads, reverts if needed, republishes.

### Step 6 — After republish
- `npm run smoke:prod`; `npm run verify:deploy -- --expect "<sentinel>"` per PR (collect
  sentinels in the brief as you go — client-bundle strings only, never server-only literals).
- **The queue is `docs/release-verification/awaiting/`, one file per merged PR** (2026-09-22; the old shared
  `## Awaiting republish` anchor made every second same-day PR CONFLICTING, which runs NO `pull_request` checks at all —
  `check:awaiting-anchor` now refuses a section written there). Hand each live-pass agent the absolute PATH to its
  file(s) — no slicing sections out with `sed`. When a file's rows are all ticked, move its content into
  `docs/release-verification.md` under that release's **Republish of …** heading in *Verified* and `git rm` the file; a
  section with a failing row stays in its file with the finding written into it.
- **A ruled COPY rename in the batch will turn a live-only smoke pin red** (2026-09-11: `ui-permission-gates` UI #6 asserted the
  label "Edit Labor Rate" that #1977 renamed; the permission assertions behind it never ran). Read the failing assertion before
  calling smoke red: a label pin on renamed copy = fix the test to pin what the click UNLOCKS (#1980), re-run that one test live,
  and treat the gate as green. The builder brief now grep-checks `__tests__/e2e` + `__tests__/workflow` for the old literal.
- **Live-verify EVERY PR's user-facing surfaces on prod, per actor** — not one representative flow. 2026-09-01: the full pass found 4 client misses in a PR that had 12k green tests + mirror + Codex-clean (#1688 → fix #1705). Protocol: smoke FIRST; then 1–2 Opus agents on disjoint surfaces, TD1 only, fixtures closed on exit, verdict PROVED / FAILED-with-evidence / NOT-DRIVABLE-why per item, evidence in the scratchpad; a PR-body line "pinned by tests, not seen in a browser" names the first surfaces to drive.
- Update the board: the run's shipped cards → Archive rows, AND sweep EVERY other section's cards against `gh pr list --state merged` since the last board update — a sibling session's ship (the cue-card rebuild, 8 Sep) leaves a "parked / to vote" card lying about a merged feature (Dave, 2026-09-08: "move anything shipped to the archive area"). Shipped rows are one line: what the user gets + PR numbers; a shipped item's open follow-ups become the new cards. Then write/refresh the memory entry (rulings + follow-ups) so no future
  session re-litigates; `/compound` if the run surfaced a reusable lesson.

## Success Criteria
- [ ] Brief on disk before the first agent launched; zero decisions invented overnight
- [ ] Every PR either merged green, or parked with a stated question
- [ ] Nothing on the hard floor executed
- [ ] Morning ledger delivered; Dave's asks reduced to one-word answers
- [ ] Post-republish smoke + sentinels green; memory updated

## Integration
- Grooming (conversation, before) → **overnight-build** → `/compound` (after)
- `/pre-push-mirror` — auth/login + org-isolation PRs ONLY, before first push
- `/codex-fix` — available to agents for a full recovery on a blocked PR
- `/handoff-session` — NOT needed mid-run; the brief is the handoff

## Troubleshooting
- **Every workflow dies in seconds with 0 steps, repo-wide** → GitHub org BILLING (failed payment /
  spending limit), not code: read the job's annotation (`gh api …/check-runs/<id>`). Only Dave
  can clear it; then `gh run rerun` the killed runs.
- **Agent dies silently, no notification** → check the usage cap first (the documented cause);
  respawn from the brief.
- **Two agents want the same file** → you mis-planned Step 3; stop one, run the two as sequential PRs.
- **A merged PR looks wrong in the morning** → revert before republish; nothing shipped.
- **Codex keeps finding new issues in each round's new code** → that's the split signal, not a
  retry signal.
