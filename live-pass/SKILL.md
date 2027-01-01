---
name: live-pass
description: Post-republish live verification of the RO-bot app (app/ only). Use when Dave says a Replit republish is complete, "smoke and verify live", "check the release-verification list", or invokes /live-pass. Orchestrates verify:deploy + smoke:prod, one Opus agent per awaiting file with browsers and the iOS Simulator, the escalation ladder + refuter before any row goes to Dave, the fixture sweep, the ledger PR, and a NEW date-stamped hand-checks page for his 📱 rows.
---

# Live pass — what closes the release-verification queue

Orchestration only. The mechanics live in the repo and are authoritative over this file:
`docs/release-verification.md` (playbook, top section), `docs/release-verification/awaiting/README.md`
(the queue), `__tests__/workflow/live-pass/README.md` + `PREAMBLE.md` + `lib.mjs` (the harness, its
idioms and its **Ceilings** list). Memory `reference_release_verification_queue` holds the recurring traps.

Run in a pool worktree (`.claude/worktrees/build-N`, claim → `reset --hard origin/main` → branch
`docs/live-pass-<date>-<HHMM>`; before the first push `git ls-remote --exit-code --heads origin <branch>` must exit 2 —
11/17: a second pass on the same day reused `docs/live-pass-<date>`, the push was refused and `gh pr create` opened #2878 on
the MORNING's stale branch). Open every PR with `gh pr create -R <owner/repo read from `git remote get-url origin`>`, never a slug typed from memory (12/15: a guessed slug was refused). One plain command per Bash call, absolute paths, never `cd`.

## 0. Is it real, and is it mine?

**First tool call of the pass, before step 1, while Dave is still at the keyboard:**
`mcp__computer-use__request_access(["Simulator", "Spark Desktop", "Messages"])`. The grant lasts for the session only
and nothing in settings can pre-approve it, so a request made mid-pass stalls the run until Dave comes back
(2026-11-09: it sat on the dialog all night). Tell Dave in one line that the dialog is up and wait for the
grant before going on. Add any other native app the awaiting files name to this ONE request. The manager
session holds the grant and drives every computer-use row itself, in sequence (one screen); an agent that
reaches a computer-use row hands it back and never calls `request_access`.

**Then the preflight — ALL in the first minutes, one message to Dave at the end of it (⛔ Dave 2026-11-17: front-load
every question; nothing may stall the run after he walks away).** Each probe is read-only and runs in this order:

| Probe | Command | A failure means |
|---|---|---|
| computer-use grant | `list_granted_applications` shows every app requested | re-request now. Refused with "in use by another Claude session" = an idle sibling still holds its old grant: tell Dave which session, he closes it or says "try again" (11/19: it sat until he came back). Request only installed apps: one missing name ("Android Studio") fails the whole request |
| Blocked PRs | `gh pr list --state open --json number,title,statusCheckRollup` | an open PR with a failed check that no live session owns (ask the siblings in step 2) is fixed in the pass or named in the report (11/19: #2880 had sat Codex-blocked for two days until Dave asked) |
| Messages scripting | `osascript -e 'tell application "Messages" to count of chats'` | Ghostty lost Automation → Messages: Dave re-enables it now |
| Firestore read rule | the read-only recipe (§3 inventory) on one known TD2 RO, printing one field | the auto-mode rule is gone: texting / stamp rows become cards — ask now |
| Browser cleanup rule | `pkill -f "Google Chrome --headless"` (exit 1 = nothing running, fine) | a leftover from a prior pass is killed now, before it collides with logins |
| Simulator + app build | `xcrun simctl list devices booted`; `xcrun simctl listapps booted \| grep -q com.tenthgear.app` (NOT `grep -i tenthgear`: it matches the Safari Home Screen web clip, a `com.apple.WebKit.PushBundle.*` id — 11/17 false yes) | no booted iPhone → boot it; no app → REBUILD it, no question (11/17: an agent built mobile `3d103cf` Debug signed "Sign to Run Locally" — the xcodebuild recipe WITHOUT `CODE_SIGNING_ALLOWED=NO`; a package-resolver crash on the first try, the retry built). In-app rows are never cards for want of a build. In the app, dismiss the iOS notification prompt ("Don't Allow") before any drag: it eats touches |
| Playwright browsers | `ls ~/Library/Caches/ms-playwright` holds the Chromium AND WebKit builds the repo's Playwright wants (a version bump leaves suites unable to launch) | `npx --prefix <app> playwright install chromium webkit` is a download: ask in the preflight message. Never launch an old build by `executablePath` |
| Mac stays awake | `caffeinate -dims` in the background for the length of the pass | a Mac that sleeps mid-run fails the iPhone smoke |
| Android emulator | `~/Library/Android/sdk/emulator/emulator -list-avds` has `pixel8` | rows wait on a fix |
| Gmail MCP | one `search_threads` for the newest TenthGear email | reconnect now |
| Dave's iPhone (only when an awaiting row names a real iPhone, camera, mic or speaker) | `xcrun devicectl list devices` → "Davo phone" not `unavailable` | ask him in the preflight message to plug it in, unlock it AND set iPhone Settings app › Display & Brightness › Auto-Lock to Never (12/1: "available (paired)" still meant locked, `run.sh --device` refused, and after he unlocked it the phone re-locked between two runs); a row split so its Simulator half is proved never waits on the answer (11/26: asked, no answer, nothing stalled). Both forms run on the device (`TG_TARGET=pwa` works there). Mic rows: AirPods away and Mac volume ≥ 50% (12/3). Sign whatever account each form holds out and the test user in, no ask (⛔ Dave 12/3); say in the report which account was signed out; sign the test user out of BOTH forms after |
| Bluetooth devices (only when an awaiting row names headphones, the PTT mic or the clip on button) | `system_profiler SPBluetoothDataType`: each named device under **Connected**, not "Not Connected" | ask Dave in the preflight message to take the headphones out of the case and switch the PTT mic on, and to leave both by the Mac until told. A device listed as paired is NOT in range or awake (12/16: "B02PTT-FF01 was in range" was written from the paired list while it was off). Re-read the list right before each device phase: AirPods drop within minutes of going back in the case |
| Test-org texting | TD1 and TD2 `features.sms` + `sms_from_number` (read-only script) | off on a test org → flip it yourself: `npm run manage-org set-feature <TD1 or TD2 id> sms on` (⛔ Dave 2026-11-17 standing OK, allow-listed for those two ids only; restore after if the row says so). Never a live store |

Then read EVERY awaiting row once for anything only Dave can do: a Replit Secret, an org flip on a LIVE store,
a `manage-org` / `sms-number` write (he types those), a purchase, a real-device-only residue, a decision a
row is waiting on. Put them ALL in ONE message with the probe results, before step 2's agents launch:
numbered 🟡 blocks for decisions, one paste-ready command list for his commands (in the order the pass needs
them), whether he wants a real-iPhone harness sitting (his Hand-Checks cards are HIS by default, ⛔ Dave 12/21 "leave
them for me": plan a sitting only on a yes; "phone is connected" means "run one check so I can approve the prompt"),
and the expected end time, built from §2's run order. A question found later in the pass is a preflight bug: note it in the ledger
so this table grows.

Standing permissions that need NO question (do not ask again): ANY read, write or DELETE of data in the test stores TD1 / TD2, direct Admin SDK scripts included (⛔ Dave 2026-12-24: "you can always read / write / delete data in the test stores"; org-scoped, verify the doc's `organization_id` first, report before / after; a restore a test left behind is done in the pass, by the manager when an agent's call is refused; if auto mode refuses the manager too, say that it is a settings gap, never re-ask for permission); test texts to TD1 / TD2 per §3; test-org mode and
feature flips via the app (memory `feedback_test_org_mode_flips_allowed`); the browser cleanup; read-only test-org
Firestore scripts; `manage-org set-feature` on TD1 (`mlTaPo12wbpUtJB9GXJM`) and TD2 (`test-dealership-2`) only (⛔ Dave 2026-11-17); the read-only Kia Kinston text-delivery read (status fields only, ⛔ Dave 2026-11-17); two Twilio-API "Stranger check" texts TD1 → TD2 per pass (⛔ Dave 2026-11-17); PRs per RULE #7.

1. `npm run verify:deploy -- --base https://app.tenthgear.ai` — the pass starts only when
   `index.html built <time>` moved past the last ledger's time (a "Published your App" commit is NOT a
   signal; a time that has not moved minutes after Dave republished is a slow deploy, not a failed one: poll before
   telling Dave it did not go through, 12/31). Record `/api/version`'s sha.
2. `ListAgents` + `SendMessage` every sibling session: "running the live pass of <sha> — are you?" Wait
   for the answers. Two passes on one republish collide on logins and fixtures.
3. `git log <last verified tree>..<this tree> --oneline` vs `ls docs/release-verification/awaiting/` —
   every merged PR that can only be proven live has a file; a missing one is written NOW (RULE #5), not
   after the pass.
4. **Read Dave's ticks back** from every hand-checks page listed in the Verified block headers since the
   last pass: `db_list` (claude-artifacts server) on collection `checks` per page, from the Claude account that made the page.
   Zero ticks is not "cards read": Dave may do them after the NEXT republish, so leave the switches, ROs and iPhone
   sign-in the cards need until ticks exist. A ticked `data-id` moves its row to
   Verified as `✅ <date> (Dave, hand-check)` before anything is driven. Unticked rows age by one republish.

## 1. Bundle + smoke

- Every awaiting sentinel in ONE `verify:deploy` run (single-quote a `$`); a sentinel that pre-exists
  elsewhere is inverted (`--expect "<OLD literal>"` must go RED).
- `npm run smoke:prod` unpiped. Transcribe the result; a red suite is replayed alone before it is a finding.
  `ui-permission-gates` pins the old RO page: while `roLinesTable` is ON at TD1, switch it OFF for the smoke and back ON
  after (`npm run manage-org set-feature mlTaPo12wbpUtJB9GXJM roLinesTable off|on`).

## 2. Drive the rows

- **Drive prod outside store hours (evenings after 7 PM Eastern, Sundays), at most 4 row agents on prod at once
  (12/25).** With 8+ agents running, creating a video took 5.7 s (median, worst 13.2) and opening one RO 2.5 s; with
  nothing else running the same calls took 1.0 s and 0.5 s. Part of that may be this Mac (load 40 that day), so it is
  not proved that stores felt it. In store hours only `verify:deploy`, the smoke and one or two agents run. Any "slow"
  finding is re-timed with nothing else running before it is written. Baseline script: `create-timing.mjs`, `probe.mjs` in
  `design-boards/live-pass-2026-12-25c/mgr/slow/`.
- **Plan the run order BEFORE launching anything (2026-12-23; on 12/21 the 65-minute store-voice agent started an hour
  in and the phone-half agent two hours in).** Write one table: each agent, its login, every org or per-user setting
  it WRITES, its Simulator, its expected minutes. Then:
  1. Longest first. Every agent with a disjoint login and settings launches in the first wave, phone halves included.
  2. The agent that writes an org setting others read goes FIRST and alone on that store, or its rows move to the
     other test store. Never leave it for the end.
  3. The layout compare starts in the first wave too (below): it has its own login.
  4. When an agent finishes, launch the next one waiting on its login the same turn.
  5. The pass ends when the longest chain ends: that chain is the end time given to Dave. Known sizes: a Smart video
     group 60 to 70 min (makes queue 4 to 5 min when several ROs make at once, and a store-voice save remakes EVERY
     unsent video on open TD2 ROs), a real-touch Simulator try 2 min, a photo read 3 min.
- Hand each agent the absolute path of its awaiting file(s); no slicing. Fill the PREAMBLE blanks and prepend a
  COMMON.md (worktree shell rules, uids, routes, testids, the rulings of record, the exact entry points, the org state
  the manager set). Never type a login address from memory: the second TD2 advisor is `E2E_TD2_ADVISOR2_EMAIL` in
  `.env.test`, and a wrong address locks the login. Opening a customer link counts as "sent" and locks that RO's video.
  Nothing is created inside `docs/` but awaiting files (`find docs -type l` before the ledger commit).
- One Opus agent per file or small group. Logins are disjoint per browser agent (`tech` / `tech_b` /
  `advisor` / `admin` / `parts`; TD2 for multi-player rows, where `tech_b` belongs to the layout compare; TD2 `admin` passes the same write gates as `tech`); API-only agents share tokens. Writers of
  per-USER or ORG-level state run in sequence, never beside a reader. Every brief: mint the agent's own RO, and clean up ONLY the ids its own POSTs returned — never "everything not in my snapshot" (12/3: wiped a sibling session's notes on shared TD2 RO 11406). Never browser-drive prod while the
  suites run.
- The `Driver` column (awaiting README) says where a row STARTS, never where it ends: `headless` →
  Chromium/Playwright or the API; `simulator` → `/ios-verify`; `📱` → the whole ladder in §3 first — a
  `📱` tag written by a PR author is a guess, not a verdict.
- ⛔ (Dave 2026-11-19) **Both forms of the iPhone app, every pass**: many technicians still use the installed
  PWA, so the pass tests it AND the App Store app (playbook step 5 in `docs/release-verification.md` has the
  detail). From `~/ro-bot/device-harness`, outside the command sandbox:
  `python3 tools/store-app-check.py smoke --udid <iPhone 17 Simulator udid> --shutdown` (about 5 min; every
  step PASS in both forms; `tools/build-shell-sim.sh` first if `build/shell-sim` is empty). It signs both
  forms in as the TD2 technician `tech_b` by force, whatever account they held (say in the report which).
  **When the release changed layout or CSS**, one manager-owned agent also runs
  `… compare --udid <udid> --shutdown`, ONE Simulator at a time (they share `tech_b`'s request limit): iPhone 17e, then
  17 Pro Max, then iPhone 17 with `--appearance both` last. About 25 + 25 + 47 min, all of it BESIDE the row agents:
  start it right after the smoke, never at the end. It holds `tech_b` and the Simulator it is on, so a Simulator row
  agent takes iPhone 17 first and is done with it before the compare gets there, or uses iPhone 17 Pro. Open every NEW
  pair in each `summary.md`; a leg that failed is re-run alone (`--legs`), and what was not judged is said so.
  A Feedback tab left dragged in one form reads NEW on every screen of that device. A phone row is driven in BOTH
  forms unless it is about one form by nature (push, deep links). A real NEW difference = evidence to Dave, no fix.
- ⛔ (Dave 2026-10-29) Missing test-org data or a test-org setting in the way is never a residue: every brief
  tells the agent to CREATE the data (a video, an MPI, a priced line, a DMS import) and names each TD1/TD2 setting it
  may flip (single/multi player, a feature, Spanish, a per-user switch), with the value to restore; it runs the row,
  restores, and reports before/after. **One owner per org switch:** the manager, or the ONE agent whose brief names it.
  An agent that needs a switch its brief does not name finishes its other rows and hands that one back, and the manager
  flips it. No question to Dave for TD1 / TD2 (⛔ 12/19); if the auto-mode check refuses an agent's flip, the manager reports it, never re-words the brief.
  Sequence org-wide flips so no sibling reads that org meanwhile. That includes the both-forms phone agent: the client caches org settings for 5 min, so a feature flipped ON and back OFF on TD2 while that agent drives TD2 shows the feature's tab on the phone for up to 5 min after the restore (12/10: an Inspection tab on a store with inspections off, a false bug that took an investigation to clear). Small fixable things the pass
  finds (a stale row's wording, a copy nit) are fixed in the pass, never reported as an "observation".
- Every FAILED is replayed locally before it is written; a real one gets a fix PR plus its own awaiting
  file the same session. Re-read rows against same-batch siblings before calling a regression.
- ⛔ (Dave 2026-11-17) Texting and every other test runs on TD1 / TD2 (or the demo org), NEVER a live customer store (Kia Kinston, McGrath, …). A row written against a live store is rewritten to TD1 ↔ TD2 before it is driven.
- ⛔ (Dave 2026-11-09) A bug REPRODUCED on prod gets its fix PR in the pass, without asking, under the normal
  PR rules (a sensitive change still opens without auto-merge and waits for Dave). Only a suspected bug waits
  for his review of the evidence, and a change to what users see or a product decision goes to him as a ruling.
  Build each fix with a builder agent launched with `isolation: "worktree"` (12/17: four fix PRs built in parallel this way while the row agents ran; a subagent WITHOUT that isolation, spawned from a pool tree, cannot write any other tree: 11/17). The brief carries the evidence paths and the repro, and says NOT to arm: the manager reads the diff (name the files, check nothing live-for-all rides along), then arms with `npm run pr:automerge`. Each fix ships its own awaiting file.
  - **Proof before arming = the failing repro, nothing more** (Dave 12/21: "what the hell is going on with 3667?"): the exact
    taps that failed on prod plus ONE "unchanged elsewhere" check. Bottom edges, Private tabs, emulation and sibling
    entry points run AFTER the merge. Tap proofs include the control's top and bottom edges, with its rect logged at
    every event of the tap (centre taps passed 40 of 40 while the top 20pt missed 0 of 12: #3637 → #3661, #3667).
  - Arming from a builder's worktree with no `node_modules`: CI's Unit & API Tests green on the same head → `-- <n> --force`;
    otherwise symlink the primary's `node_modules`, run, remove the symlink.
  - A fix that loosens a check on what the customer hears or reads: the brief names what a valid replacement IS and the
    negative cases that must still fail ("any 1 to 3 words" was blocked, #3681; same class as #3650).
  - A fix that grows after Dave's "merge on green" (⛔ 12/18) stays armed; tell him what grew. Disarm
    (`gh pr merge <n> --disable-auto`) and ask ONLY when the growth reaches a path every store uses AND no real-engine
    run has covered it; drive it first (`reference_store_shell_local_branch_in_simulator`; Android via `adb reverse`)
    and if that passes, re-arm without asking.
  - A fix that watches or moves ONE open control (a text box, a card, a sheet): before arming, ask whether two of them can be open at once and drive that case; anything the list or page owns (a spacer, a size observer, keyboard listeners) gets one owner per list that each control joins (#3818: proved clean on the Simulator with one box, then blocked for two; #3805 the same class).
  - A builder that finished before a context compaction no longer answers by name. Launch a new builder with the old worktree's path, the PR's head sha and the old builder's notes folder (12/25, #3818: worked first try).
  - After arming a fix that adds a sweep over a whole folder, re-check `origin/main`'s Tests run once (#3582 met #3581).
  - A fix that keeps something in place while the page changes: at the SECOND Codex block of the same kind, stop adding inputs and change the design (12/31, #4009: four blocks; `docs/lessons-learned/open-box-above-ios-keyboard.md`).
  Copy the pass's evidence out of the scratchpad to a durable folder before writing any path into a ledger or hand-off.

## 3. Drive it yourself — Dave's page is the failure case, not the handoff ⭐

**The target number of rows on Dave's page is ZERO.** Every card on it is a row the pass failed to
drive, and the card has to prove that failure. "Needs a real device", "touch feel", "only Dave has the
phone" are not reasons; a numbered ceiling with quoted attempts is. Report `rows to Dave / rows total`
in the ledger and in the message to Dave; the number is expected to fall every pass.

**Driver inventory on this Mac (use ALL of it before writing a card):**

| Driver | Reaches | Use it for |
|---|---|---|
| API (`lib.mjs` `api()`, role tokens) | every server behaviour, footprints, Firestore state via the debug routes | the first attempt for any row whose Expected is a stored value or a status |
| Playwright Chromium (headless, phone viewport, `hasTouch`, `fakeCam`, TTS dictation via `routeTts`) | every client behaviour that is not engine-specific; file inputs; HTML5 drag; mic/camera via fakes | the default for UI rows |
| Playwright WebKit (the build the repo's Playwright installs = the desktop Safari engine) | Safari-engine rendering, drag, inputs, `date`/`number` quirks | any row that says "Safari" — BEFORE deciding it is Dave's |
| Playwright device emulation (iPhone descriptors) | viewport, UA, touch events, `safe-area` declarations | layout rows; never for "the keyboard rises" |
| iOS Simulator, real Mobile Safari via safaridriver (`/ios-verify`, iPhone 17 booted) | WebKit-on-iOS truth: fixed-position, momentum scroll, `dvh`, PWA install flow via Safari UI, mock camera | any row that still reads "iOS" after WebKit passed Real TOUCH rows (12/18): safaridriver dies on a real touch; drive with the checked-in `__tests__/workflow/live-pass/hid.m` and read the page through the WebKit inspector (`sim-inspect.py`; scripts in `design-boards/line-list/live-pass-2026-12-18/SIM`). With two Simulators booted the stock script takes the first inspector socket, which can be the OTHER device: use the copy that takes `WIR_SOCK`. An iOS-only CSS fix is proved before its PR by injecting the committed rule into the live page here (12/18: 19 A's card shipped unseen and did nothing) |
| computer-use on the Simulator WINDOW (`request_access(["Simulator"])`, native app, full tier) | PROVED 2026-10-27: the real iOS keyboard (⌘K "Toggle Software Keyboard" once per boot, then tap the field), the Home Screen (window-chrome Home button → a standalone PWA icon), lock (⌘L) and unlock (Home twice); `simctl openurl` to load a page, `simctl io screenshot` for the whole device | every keyboard / Home Screen / lock / app-switch row, paired with a safaridriver session for rects and JS (memory `reference_ios_simulator_webdriver_recipe`) |
| claude-in-chrome (Dave's real Chrome, his logins) | real-browser Chrome with real extensions and cookies | a desktop row where headless Chromium passed but "real Chrome" is the claim |
| Gmail MCP (TD1 tech mailbox dave@ro-bot.io) | email bodies, links, timing | every "an email arrives" row |
| Read-only Firestore script (⛔ Dave 2026-11-17: auto-mode allow rule in `~/.claude/settings.json`) | any stored field on a TEST-org doc (stamps, `*_at`, ledger rows) | every row whose Expected is a stored value the API does not return. Write it in the scratchpad; import dotenv by absolute path (`/Users/davidsonders/ro-bot/app/node_modules/dotenv/config`) and `server/firebase-admin` by absolute path (it exports only `admin`: `const { admin } = await import(…); const db = admin.firestore()`; an issue's `repair_order_id` is the RO's numeric `id` field, not its doc id); wrap in `async function main()` (tsx runs it as CJS: no top-level await); run `DOTENV_CONFIG_PATH=/Users/davidsonders/ro-bot/app/.env npx --prefix /Users/davidsonders/ro-bot/app tsx <file>`. READ only, test orgs only, never print a key. Never a Dave card for this |
| Messages on this Mac, by script (⛔ Dave 2026-11-17 standing OK; Ghostty has Automation → Messages) | a real handset's STOP / START / HELP / reply texts, as Dave's number | every 📱 texting row. ONLY to TD1 +1 984 283 5916 and TD2 +1 984 333 4016, ONLY STOP / START / HELP / "ok" / "<x> check"; every STOP undone by START in the pass. Send with `osascript` to the exact number (never by clicking the conversation list: it re-sorts — the 11/17 stray STOP); read delivery from `chat.db` read-only. Anything else = ask Dave |
| Fixture changes (feature flag ON, TD1/TD2 mode flip, `mintRo`, cold-store/restore) | rows blocked by the test org's state | "the test org has it off" is never a reason — set it and test |

| Real-iPhone harness `~/ro-bot/device-harness/run.sh <test> [--sim\|--device]` (⛔ Dave 2026-11-17; XCUITest on "Davo phone" or the Simulator; README there) | the app AND Mobile Safari on Dave's real iPhone: real camera, mic (Mac `say` speaks), speaker (Mac mic + `tools/peak.py`), photo library, Home/return, permission prompts. The iOS 26.5 Simulator shell now has a test-pattern camera (`--sim` video runs) | every row that names a real iPhone, camera, mic or speaker: `--sim` first, then the device in ONE planned sitting (phone unlocked by the Mac, Auto-Lock Never, ringer on, Mac input = MacBook mic). A device sign-in replaces Dave's own session in his app: tell him and sign him back out after. Say "the phone is free" ONCE, after the refuter and every repro that needs it; a missed device repro becomes a card, never a third ask |
| Real Bluetooth from headed real Chrome (PROVED 12/16; Playwright `channel:'chrome'`, CDP `DeviceAccess.enable` + `selectPrompt` picks from Chrome's own device list, no hands) | Dave's real PTT mic over Web Bluetooth; his real headphones as mic and output (open them by label; CoreAudio default in/out switched and restored for "heard in the headphones", MacBook mic recording as the silence check) | every row that names real headphones or the PTT mic's menu, BEFORE a card. No brief may forbid connecting Dave's own devices from the page (12/16: that rule alone made 8 cards). On a Mac a handheld paired in macOS is listed TWICE: wait ~2 s and pick the second (LE) entry, the first always fails. Still hands: a press of a real button, headphones into the case, a walk out of range. Driver + step scripts + traps (12/17 sitting): `~/ro-bot/device-harness/ptt-chrome/README.md`: pick devices by id never by position; Chrome closes its device list when another program comes to the front (Dave must not type while it is open); a page load drops the link, navigate with pushState; Playwright fakes focus, prove the front program with `lsappinfo front`. Each hand step is its own message with ONE thing to listen for (yes / no) |
| Android emulator (`~/Library/Android/sdk`, AVD `pixel8`, Android 15, Chrome 124; Playwright `_android` over adb) | Android Chrome truth: touch, the zoom rail, file inputs, layout | every Android row. Boot headless (~12 s); ⛔ `adb shell am set-debug-app --persistent com.android.chrome` once per AVD or `launchBrowser()` polls forever — recipe in memory `reference_android_emulator_recipe` |

Not reproduced by any driver here: a Samsung device (its long-press menu), an incoming call, cellular, and a REAL
screen lock on Dave's iPhone. (Its camera, mic and photo library ARE reachable, through the harness, when he said yes to
a sitting.) ⛔ A faked lock proves nothing about a camera or mic: `visibilitychange`, the Simulator's Home button and its
test camera all passed while the real iPhone recorded nothing. Any "lock" / "app switcher" / "come back" row on a screen
that holds a camera or mic is a REAL-iPhone row, and its recipe includes a NEW take after the return. A capture that
"proves silence" is first checked on a known-loud sample (ffmpeg dropped samples; `-af aresample=async=1:first_pts=0`).
Known not-bugs: the store app has no edge back-swipe (a Safari-tab matter); the upload banner is hidden on the record and
review screens; a video left after 1 of N chapters is an unfinished draft. The four classes above are the ONLY classes that go to Dave without a ladder attempt;
the card still names which one. ⛔ (Dave 2026-11-17) **A Samsung-only residue is NOT a card:** Dave has no Samsung, so
prove the Pixel 8 emulator half and close the residue `➖ closed — accepted on first user report`.

Helpers driving the Simulator never sign out a session they did not create (`store-app-check.py` is one exception, it signs in by force; Dave's real iPhone is the other: the manager signs either form in or out freely) (11/17: a Guide me agent signed out a
Safari session left by someone else); use a free device, or report it and stop.

**The ladder (every rung attempted IN ORDER, each attempt quoted on the card: the command or action,
what happened, how long it took):**

1. API / footprint → 2. Playwright Chromium → 3. Playwright WebKit → 4. iOS Simulator via safaridriver →
5. computer-use on the Simulator window (proved: keyboard, Home Screen, lock) → 6. Android emulator
(Playwright's `_android` over adb, once installed) → 7. a fixture change that makes any of 1–6 work.

A row goes on Dave's page only when ALL hold:

- **A ceiling is named by number** from the harness README's Ceilings list, and that ceiling is the
  rung where the attempt actually stopped (a ceiling-1 keyboard row that was never tried through rung 5
  is not finished).
- **The row was split.** Whatever half CAN be proved (the declaration, the rect, the state after the
  action, the API footprint) is proved and ticked in the file; only the residue goes to Dave, reworded
  to that residue. A residue of "and it feels right" is dropped, not handed over.
- **An independent refuter signed off.** One Opus agent per batch of candidate cards, briefed with the
  cards' text, the harness README and this inventory, whose only job is to drive ANY of them. It gets
  real time (up to 20 min per row) and the same logins. A refuted row is driven and ticked; the
  refuter's verdict is quoted on every surviving card.
- **Carried-over rows are re-tried**, not re-copied: a row carried from a previous page gets the
  ladder again with any new rung (a new driver, a fixture that now exists), and its age is on the card.

## 4. Fixture sweep, promotion, ledger

0. Stop every headless browser the pass started: `pkill -f "Google Chrome --headless"` (allow-listed; never touches Dave's own Chrome). A leftover one polled prod as TD1 and played dings for 16 h after the 11/16 pass.
1. `node __tests__/workflow/live-pass/sweep-fixtures.mjs` (dry run) → read the list → `--apply`. Runs
   unconditionally, before the ledger PR, both orgs if TD2 was used.
2. For every file whose rows all proved and whose surface is stable: promote API rows into
   `__tests__/workflow/` cases and UI rows into a creds-gated Playwright spec (the
   `ui-permission-gates.spec.ts` shape; labels are guarded by `e2e-label-pins-exist.test.ts`). Note
   `promoted → <test file>` on the Verified `###` line, or `promotion: deferred (<why>)`. The test code
   ships in its OWN PR (a test file under `__tests__/workflow` takes the ledger out of docs-only Codex
   scope); run it against prod first and say so in that PR.
3. The ledger agent works from a `PASS-NOTES.md` the manager writes (build, smoke, per-agent facts, fixes, org state,
   follow-ups) plus the awaiting files, after `git merge origin/main` on the ledger branch (fix PRs add awaiting files
   mid-pass). It counts rows with `grep -c`; no row count goes to Dave from memory. Both pool trees may be held by then:
   claim with `npm run tree:claim -- build-N <branch>`; `HELD` / `NOT PARKED` = `git worktree add .claude/worktrees/<name> -b <branch> origin/main`,
   removed after the merge.
   Ledger PR (docs-only, auto-merge via `npm run pr:automerge -- <n>`; never write the bare flag `--expect` in the ledger's prose, say "the `verify:deploy` expect flag": `check:release-rows` fails any line holding it with no quoted value (#3816); never write "fix #N" / "fixes #N" / "closes #N" in its commit or body, write "→ #N": GitHub closes PR #N when the ledger merges — 12/8 it closed the open fix #3233): move closed files to Verified
   under one `Republish of <date>` header that carries the sha, the counts (proved / partial /
   not-drivable / failed), the judgement calls for Dave, the hand-checks page URL, and every 📱 row older
   than three republishes listed for his ruling (run it next pass, or close as `accepted on first tech
   report`).

4. The iPhone harness is its own repo (`RO-bot-Inc/device-harness`, private): `git -C ~/ro-bot/device-harness status -s` is empty
   before the report. An agent's edit to it is read, committed and pushed to `main` (12/17 and 12/20 edits sat uncommitted
   until 12/23).

## 5. The hand-checks page — new every pass

- Build from `hand-checks-template.html` in this skill dir (db-backed ticks, localStorage fallback, CSS
  overlay annotations). Publish with the Artifact tool, `capabilities: {db: {}, user: {}}`, title
  `Hand-Checks <YYYY-MM-DD>`, icon `checklist`, screenshots via `files` + `root`.
- One card per surviving row: Where / Do / Expect in Dave's words, an annotated capture FROM THE PASS
  (the agents' own screenshots, boxes positioned in percent; never fresh captures, no image libraries),
  the named ceiling, the ladder evidence, the refuter's verdict. Group by device; carried-over rows last
  with their age. Reuse a carried row's `data-id` so its ticks follow it.
- A card's Expect says what the ROW's Expected says, in Dave's words, and nothing more (2026-11-11: a card
  promised "repair-order list calls only" where the row claimed only "no customer or vehicle lookups").
- A card that needs Dave live (his handset, his signed-in console) is run as ONE planned sitting: before he
  starts, list every open row in the queue that needs him or the state his action creates, order them with
  their waits, and tell him the number of steps and which is the last (2026-11-11: two rows were found
  mid-session and he came back an hour later for one more text). If his Chrome is already signed in to the
  console and he says to take over, drive the read-only part yourself (harness README, 2026-11-11 notes).
- ⛔ (Dave 2026-12-02) **Every moment the pass needs Dave's HANDS** (unlock or plug in the phone, aim the camera, tap,
  reseat a cable, say "ready") gets its own short message: no results above it. It ENDS with
  `🔴🔴 **YOUR HANDS NEEDED NOW** 🔴🔴`, then numbered steps naming the device and app at each step, then the one word
  to reply. Send a `PushNotification` with the same one-line ask in the same turn. Never tuck the ask into a status
  update: on 12/2 "photograph the page and say ready" sat at the end of a results message and he nearly missed it.
  Memory `feedback_hands_on_signal`.
- ⛔ (Dave 2026-12-17) **Dave works on other things while the pass runs, with this session off to the side: the big red dots are the ONLY thing that means "your hands".** He does not read status lines. So:
  - Anything he must do OR must not do with his hands gets the `🔴🔴 **YOUR HANDS NEEDED NOW** 🔴🔴` block (the rule above), every time, including "keep the phone where it is", "don't touch the screen while it runs", "leave that window in front" and "I will tap the shutter myself". A hands instruction written as a plain sentence in a status update is a miss (12/17: "please keep hands off the phone" sat in a status line; earlier he took a photo by hand because nothing said the pass would).
  - A message with NO red block means he has nothing to do: never put a request to him in one. When a device phase starts, the block says for how long he should leave the device alone; when the phase ends, one line says the device is free again.
  - The block is repeated in full each time it is still open (he may see only the latest message), and each new ask sends a `PushNotification`.
  - A hand step takes him SECONDS, then the device is his again (⛔ Dave 2026-12-17: "I'm not going to hold my phone in front of the screen or keep that window up for 15 minutes"). Never ask him to hold, aim or park a device for a phase. Get the app to the exact screen first (the camera already open), then ask for the one action only he can do (aim + shutter + Use Photo), and take over. Photos that need no aim (damage photos, the crop screen itself) the harness shoots with the phone lying anywhere.
- A card that asks Dave to run a command gives ONE paste-ready line with no prefix word (`cd ~/ro-bot/app && …`, never "Run …" — 11/17 he typed "Run"), and the pass ran that exact line first. Better: a stored-value read is not a card at all (read-only Firestore script above).
- **When Dave takes the real-iPhone rows himself** (his choice 12/18): numbered steps per card and QR codes he scans to open
  the store app on the test RO (`https://app.tenthgear.ai/repair-order/<id>?org=<org id>`). First rehearse the same flows
  on the Simulator (12/18: two cards were withdrawn after the page went out), sign the store app in as the TD2 technician
  (`TG_FORCE_SIGNIN=1 TG_ORG=td2 TG_ROLE=tech run.sh signin --device`, phone unlocked, about 2 min), mint the ROs, and
  keep every switch the cards need ON until his ticks are read back. The hand-off block says so, with the restore step
  written as "only once ticks are read back". Publish from the session scratchpad.
- Verify the empty `checks` collection reads back with `db_list` before reporting.
- ⛔ (Dave 2026-12-22, replaces the 12/17 "park it in the backlog" rule) **Nothing a pass notices goes to
  `docs/overnight/BACKLOG.md`.** Dave does not read that file ("I don't really keep tabs on that backlog so I'll
  never see them"). Every observation the pass makes beside its rows is sorted and ends in one of these, in the pass:
  - **A clear bug: fixed.** Reproduce it, then a fix PR in the pass (memory `feedback_suspected_bug_check_dont_ask`).
    One sighting, or a reading of the code that nobody saw happen, is replayed first; if it cannot be reproduced it
    is listed as "seen once, not reproduced", never filed anywhere.
  - **A large issue that needs his judgement: a plan.** `docs/plans/<slug>.md` in a docs PR: the evidence, what is
    known, what a deep dive would settle, the options. Its design choices go on the pass's decisions page.
  - **A possible enhancement: a question on ONE design decisions page for the pass** (`/design-decisions`, frames
    from the pass's own screenshots or the mocked page; "leave it as it is" is always an option). A surface with a
    live design session still gets its question on that session's page (`SendMessage`, wait for "taken").
  - A harness or brief defect is fixed in the pass (the skill, the brief template, the harness README).
- ⛔ (same ruling) **The end report carries the whole list in the message itself:** every observation, one line each,
  with where it ended: fixed (PR number), plan (path), decisions page (question number), or seen once, not
  reproduced. Then the decisions page link and its numbered 🟡 blocks. A pass with no observations says so.
  Group the list by what a store user would feel (Dave asked for this 12/29): **address now / borderline / fine as is**. Each line says
  who meets it, at which stores (a switch that is off everywhere = nobody yet) and what would move it up a bucket.
  Only what blocks the pass or the republish is asked DURING the pass. Memory `feedback_live_pass_no_ux_questions_at_end`.
- A builder's fix that mixes a switch-only change with shared code live for every store (or one that touches a
  standing ruling) is SPLIT before arming: the safe half merges, the other is a draft PR named on the pass's decisions page or in its plan (12/17: #3530 / #3532).
- Report to Dave: sha, counts, the fix PRs, what is not done, and the full list of observations with where each ended (above). Leftovers live in the hand-off block on main; say the session is done, no hand-off suggestion (Dave 12/21). Then update
  memory `reference_release_verification_queue`'s *Latest state* line only (one line; narratives live in
  the Verified history).

## Don'ts

- Never add a `###` under the main doc's *Awaiting republish* heading (`check:awaiting-anchor`).
- Never rewrite the Verified half; append-then-move, and on a same-anchor conflict take main's structure
  and re-add only your own moves.
- Never flip an org-level setting on a LIVE store without Dave's word. TD1 / TD2 switches: §2, one owner per switch.
- Never a blanket "needs a real phone" line on the page — the reason is per card, with the rung evidence.
- Never hand Dave a row because it is faster than driving it. The pass has the time; he does not.
- Never list an agent's "seen beside the rows" item in the report before reading the code for it once: can a user reach it (a link no screen builds is not a finding), and is the real case wider than what the agent saw (12/17: `?tab=<line id>` was unreachable; the line namer's overwrite was reported as a seconds-long race when any later Complaint edit did it). Unreachable = dropped; wider = reported as the wider case.
- Never open the ledger PR with a check the pass itself named and did not run. Before the PR, grep the pass notes and agent reports for "not tested", "not proved", "not measured", "did not test" and RUN each one (11/26: "a click during the wait was not tested" and "no AI call: not proved" were both run only after Dave asked "anything else to test?"; the click found a double registration, and both needed a second ledger PR).
- Zero surviving cards = no hand-checks page; say so in the ledger header instead of publishing an empty one.
- Never tick a row whose OWN text says more than was driven (Codex blocks the ledger on each, #2590): a
  reword goes INTO the row's How/Expected, never only into the pass note; a split row becomes two rows
  (the proved half ticked, the residue unticked or `➖ dropped` with its reason); "Still in awaiting: N"
  is counted with `ls` on the ledger branch, never from memory. Before the PR, grep the pass notes for
  "reworded" / "wording" / "not driven" and check each against its row.
- The promotion note (§4.2) goes on every closed `###` line IN the ledger PR — not after Dave asks.
- A local build used to replay a FAILED row: read the port from the dev server's own log before briefing an agent (12/15: a sibling session held 3000, mine was on 3001, and the agent tested the sibling's older build).
- A ruling Dave gives after the ledger merged ("ok" = close the row) is its own small docs PR the same turn: mark the row `➖ closed`, say it was never run, move the file under a new `###` header in Verified.
- Never add a "Notes from the <date> pass" section here. A lesson edits the step it changes, or replaces the rule it overrides, in the same edit.
