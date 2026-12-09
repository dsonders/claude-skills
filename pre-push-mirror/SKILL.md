---
name: pre-push-mirror
description: Internal /code-review mirror run BEFORE the first push of a RO-bot app PR that touches auth/login or organization_id tenancy, so the paid Codex gate passes in one round.
argument-hint: [none — operates on the current branch's unpushed diff]
---

# Pre-Push Mirror: Pass the Codex Gate on the First Try

The Codex review gate is a PAID adversarial reviewer that reports the first wall, not the whole wall — each block costs a round. This skill runs an internal review that mirrors Codex's rubric over the unpushed diff, fixes what it finds by explicit triage rules, and pushes once.

**Track record:** #1418 skipped it → 2 paid rounds. #1419, #1420, #1421 ran it → each passed Codex first-try, and the mirror surfaced real defects Codex never demanded (a missing Storage-existence proof, a fail-open wiring test proven by meta-probe, an unconverted sibling class). #1431 (pricing + background writes) → 6 real defects fixed pre-push (a torn two-clock read that rendered a clean finish as failure, a blur-storm from a healthy-path arm, an unhandled-rejection tail, a burned pass budget), Codex first-try green. #1465 (43-file money path, built by an Opus agent with 29 self-probes already run) → the mirror STILL found 10 real defects the builder's own probes couldn't (a no-keystroke blur that wrote a PATCH, a gate whose new field neither caller passed, an unreordered row variant, a figure that vanished on closed ROs, a same-value save dropping frozen money) — Codex first-try green. #1552 (money-display caption, 3-file diff) -> 9 findings, 6 fixed pre-push (a mount dead for every actor, a missing covered-row split, a silently-excluded sibling population), Codex first-try green. #1660 (video write-gate parity, auth + destructive + in-flight upload) → 10 findings, 9 fixed pre-push (a widened 404 the upload client reads as "delete the clip", a refused object left public, a route/txn verdict split, an alert email per re-assigned clip) — and the ONE bucketed "document" (a background caption job writing by bare `doc(id)` after the gate, "same shape as the reference route") was Codex round 1's P0. #3276 (recall bulletin picker: a new org-scoped write txn + an NHTSA fetch) → 4 findings fixed pre-push (a choice lost on X → Y → X, a write over a recall changed since the sheet opened, an unbounded fetch on the remedy route, no way off a bulletin whose read fails), Codex first-try PASS; same-day siblings with no mirror run in their PR record (#3254, #3257, #3260) took 2 to 4 paid rounds. Build agents verify what they wrote; the mirror verifies what they didn't think of — and a tenancy-subject residual you write down is the next block, every time. **If the `/code-review` orchestrator dies mid-run (model limit), its finder agents' notifications still carry every finding — triage from those directly; don't re-run.**

**This is not gaming the gate.** Codex reviews the identical final diff either way; the mirror adds a partially-uncorrelated review before it, and deferrals are documented in the PR body where both Codex and Dave see them. Nothing is hidden, split, or crafted to evade the rubric.

## When to Use This Skill

**Use ONLY when the unpushed diff touches one of these two domains** (Dave's ruling, 2026-09-04 — the 9/5 audit of 201 code PRs found mirrored and un-mirrored PRs of the same size bounced the same number of times, so the mirror is kept where a miss is a security hole, not as a blanket step):
- `organization_id` isolation / tenancy (RULE #1)
- Auth / login / access control (any of the three auth patterns)

**Don't use for:**
- Schema, pricing, destructive ops, customer-facing surfaces, background writes — these ship on the Codex gate alone now; the PR-size cap (~800 non-test lines, RULE #7) does more for their round count than a mirror did.
- A PR that already FAILED the Codex gate → `/codex-fix` (the reactive complement).
- Trivial or advisory-scope diffs (docs, secret-free test-only) — Codex doesn't block there; push.
- Repos without a Codex gate (`website/`, `GTM/`).

## Workflow

### Step 1 — Preconditions

- All implementation work is COMMITTED locally (never review a dirty tree; probes need a committed baseline).
- Local gates already green: targeted jest, `npm run check:org-scoping` (if org/auth touched), tsc.
- The branch has NOT been pushed. If it has, and no Codex run happened yet, proceed anyway; if Codex already ran, switch to `/codex-fix`.

### Step 2 — Run the mirror

**Warn Dave first, brief agents second:** before launching, tell Dave in one line that the review's helper agents may raise read-only permission prompts (a harness path check; safe to approve). Any agent YOU brief opens with, verbatim: "NEVER `cd` in a Bash command — every command uses absolute paths (`git -C /abs/repo …`); a `cd` + relative path raises a permission prompt for Dave even under bypass mode." (memory `feedback_no_cd_in_subagent_bash`)

Invoke `/code-review high` on the branch diff (vs `origin/main`). Let it complete; it mirrors Codex's rubric (correctness → org/auth → security/leakage → wiring/regressions → failure-path and unattended-write contracts).

**Stall watch (known harness bug, hit twice 2026-08-15):** a backgrounded /code-review fork's final VERIFIER notification can be delivered to the MAIN session instead of back to the fork — the fork then reports "waiting on the final verifier" and sleeps forever while its verdicts sit in your transcript. If the review is quiet well past ~30 min: `ListAgents` (the fork won't be live), then `SendMessage` the fork its verifier's result verbatim and tell it to assemble the final findings from its transcript — do NOT re-run the review. Set yourself a check-in when you launch it; don't wait for the user to notice. **Verdict-never-routed variant (2026-08-25, #1550):** the fork reported "cleanup bundle CONFIRMED, seven verifiers still running" and then vanished from `ListAgents` with NO final findings message — the verifier verdicts sat only in the subagent transcripts. Don't re-run: spawn ONE Opus agent to reconstruct the list from `~/.claude/projects/<project>/<session>/subagents/agent-*.jsonl` (the orchestrator's + the finder/verifier files by mtime; pull each agent's final text, keep CONFIRMED, list PLAUSIBLE, drop REFUTED, and note whether a later commit already fixed each). Took ~2 min and recovered 8 confirmed findings (three Codex-blocking) that would otherwise have shipped. **Lightest variant (2026-08-25, #1552): the fork STOPS mid-dedupe claiming N finders are still outstanding when they have in fact finished** — before any reconstruction, just SendMessage the fork: "your outstanding finders may have finished — check their results, finish the dedupe, deliver final findings; do NOT re-run." It resumed with full context and delivered the consolidated list in one round (~2 min). Escalate to the reconstruction agent only if the fork no longer resolves.

### Step 3 — Triage every finding (the rules that make this work)

| Finding type | Action |
|---|---|
| Correctness / security / tenancy defect | **Fix now.** |
| Partial-class coverage ("you converted 4 of 7 sibling paths") | **Widen the diff to close the WHOLE class** — Codex will demand it anyway, and a class half-closed reads as an oversight, not a scope choice. |
| A test/guard that is fail-open | **Fix, then META-PROBE it**: construct the exact broken build the old guard could not see and confirm old-guard-passes / new-guard-fails. |
| Behavior-preserving refactor of PROVEN code (consolidations, dedups, helper extraction in untouched paths) | **DEFER.** List it in the PR body as a follow-up. Review churn in a sensitive diff costs more than the cleanup buys. Exception: if it deletes code the diff itself introduced, just take it. |
| Advisory whose SUBJECT is a blocking domain (tenancy, races, paid-call budgets, **a missing mobile/touch affordance (RULE #3), pre-auth resource amplification/DoS, an enforcement gate's FAIL DIRECTION**) | **Not safely deferrable** — fix it or scope-reset; a PR-body safety argument does NOT survive a hole IN a blocking domain (#1362). Enforcement-gate corollary (#1509, 2 post-mirror blocks): any PERSISTENT fail-open state (malformed config, cached error) means the gate never enforces — "fail open, loudly logged" is not enforcement; and re-ask who ARMS a self-arming mechanism after every fix (it must be the population that always flows, never only the restricted one). 2026-08-20 double-proof: #1493 deferred a touch-removal gap ("lifecycle is desktop-scoped") and #1496 deferred doubled pre-auth multer buffering ("bounded by cap + limiter, documented") — Codex blocked on the documented deferral BOTH times, verbatim. If the mirror writes a residual paragraph for one of these domains, that paragraph is the next block. **A surface a RULING enumerates is one of these domains (#2050, 2026-09-18): the PR body listed the notes-count hover as a "known omission" and Codex P1'd exactly it — close it, never document it.** **Write-time-gate corollary (#1553, 2 blocks in one PR): a select-time permission/stage check on a write that commits in a txn is NEVER deferrable — not by "pre-write by design", not by a sibling gate's precedent, not by a harmlessness argument; and once the gate is in the txn, Codex judges it INPUT BY INPUT — every mutable input (RO fields, org customization) must come from the txn's own reads; only principal/request-side values may be captured pre-txn. Enumerate the guard's full state-input closure and classify each before the push.** |
| Layer escalation / conflicts with one of Dave's recorded design rulings | **Ask Dave** — never auto-apply, never silently override a ruling to satisfy a reviewer. |

### Step 4 — Apply the fixes

- Route fixes to the SAME agent/context that implemented the PR (continuity beats a cold agent re-deriving the design).
- New commit — don't amend (keeps the mirror round reviewable).
- Probe every new/changed guard ONE AT A TIME (revert its fix, confirm red on the right assertion, restore by targeted re-edit — never `git checkout --` on uncommitted work).
- Re-run full local gates (full unit+API sweep, `check:org-scoping`, tsc with fresh tsbuildinfo).

### Step 5 — Push ONCE, then write the PR body honestly

The PR body must carry: what the mirror round changed and why, every DEFERRED item as a named follow-up, and residual risks for the reviewer. A clean gate must never read as "nothing to look at."

Then apply RULE #7: non-sensitive → `npm run pr:automerge -- <n>` (the guarded wrapper; never bare `gh pr merge --auto`); sensitive → no auto-merge, ask Dave to review.

### Step 6 — If Codex blocks anyway

Run `/codex-fix` and seed it with this mirror's full output — a block after a mirror is most often a finding the mirror mis-bucketed as advisory/deferred (#1355 pattern). Afterward, note the mirror's blind spot (one line, in memory or the lessons INDEX per the routing table) so the next run is tighter.

## Success Criteria

- [ ] Mirror ran on the complete committed diff before any push.
- [ ] Every finding triaged into exactly one bucket from the Step 3 table.
- [ ] Whole-class findings closed across ALL siblings, not just cited lines.
- [ ] Every new/changed guard probed individually; fail-open fixes meta-probed.
- [ ] Full gates green after the fix commit.
- [ ] One push; deferrals + residuals in the PR body.
- [ ] Sensitive carve-out respected (no auto-merge; Dave asked).

## Integration with Other Skills

- `/code-review` — the review engine this skill invokes and triages; use it bare for non-blocking-domain diffs.
- `/codex-fix` — the reactive complement, after a real Codex BLOCK. Its whole-class doctrine and probe rules are the same ones Step 3/4 apply proactively.
- `/compound` — if a mirror round surfaces a durable class worth recording.
