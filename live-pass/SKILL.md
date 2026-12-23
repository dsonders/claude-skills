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
| Android emulator | `~/Library/Android/sdk/emulator/emulator -list-avds` has `pixel8` | rows wait on a fix |
| Gmail MCP | one `search_threads` for the newest TenthGear email | reconnect now |
| Dave's iPhone (only when an awaiting row names a real iPhone, camera, mic or speaker) | `xcrun devicectl list devices` → "Davo phone" not `unavailable` | ask him in the preflight message to plug it in, unlock it AND set iPhone Settings app › Display & Brightness › Auto-Lock to Never (12/1: "available (paired)" still meant locked, `run.sh --device` refused, and after he unlocked it the phone re-locked between two runs); a row split so its Simulator half is proved never waits on the answer (11/26: asked, no answer, nothing stalled). Both forms run on the device (`TG_TARGET=pwa` works there). Mic rows: AirPods away and Mac volume ≥ 50% (12/3). Sign whatever account each form holds out and the test user in, no ask (⛔ Dave 12/3); say in the report which account was signed out; sign the test user out of BOTH forms after |
| Bluetooth devices (only when an awaiting row names headphones, the PTT mic or the clip on button) | `system_profiler SPBluetoothDataType`: each named device under **Connected**, not "Not Connected" | ask Dave in the preflight message to take the headphones out of the case and switch the PTT mic on, and to leave both by the Mac until told. A device listed as paired is NOT in range or awake (12/16: "B02PTT-FF01 was in range" was written from the paired list while it was off). Re-read the list right before each device phase: AirPods drop within minutes of going back in the case |
| Test-org texting | TD1 and TD2 `features.sms` + `sms_from_number` (read-only script) | off on a test org → flip it yourself: `npm run manage-org set-feature <TD1 or TD2 id> sms on` (⛔ Dave 2026-11-17 standing OK, allow-listed for those two ids only; restore after if the row says so). Never a live store |

Then read EVERY awaiting row once for anything only Dave can do: a Replit Secret, an org flip on a LIVE store,
a `manage-org` / `sms-number` write (he types those), a purchase, a real-device-only residue, a decision a
row is waiting on. Put them ALL in ONE message with the probe results, before step 2's agents launch:
numbered 🟡 blocks for decisions, one paste-ready command list for his commands (in the order the pass needs
them), and the expected end time. A question found later in the pass is a preflight bug: note it in the ledger
so this table grows.

Standing permissions that need NO question (do not ask again): test texts to TD1 / TD2 per §3; test-org mode and
feature flips via the app (memory `feedback_test_org_mode_flips_allowed`); the browser cleanup; read-only test-org
Firestore scripts; `manage-org set-feature` on TD1 (`mlTaPo12wbpUtJB9GXJM`) and TD2 (`test-dealership-2`) only (⛔ Dave 2026-11-17); the read-only Kia Kinston text-delivery read (status fields only, ⛔ Dave 2026-11-17); two Twilio-API "Stranger check" texts TD1 → TD2 per pass (⛔ Dave 2026-11-17); PRs per RULE #7.

1. `npm run verify:deploy -- --base https://app.tenthgear.ai` — the pass starts only when
   `index.html built <time>` moved past the last ledger's time (a "Published your App" commit is NOT a
   signal). Record `/api/version`'s sha.
2. `ListAgents` + `SendMessage` every sibling session: "running the live pass of <sha> — are you?" Wait
   for the answers. Two passes on one republish collide on logins and fixtures.
3. `git log <last verified tree>..<this tree> --oneline` vs `ls docs/release-verification/awaiting/` —
   every merged PR that can only be proven live has a file; a missing one is written NOW (RULE #5), not
   after the pass.
4. **Read Dave's ticks back** from every hand-checks page listed in the Verified block headers since the
   last pass: `ArtifactData` list on collection `checks` per page URL. A ticked `data-id` moves its row to
   Verified as `✅ <date> (Dave, hand-check)` before anything is driven. Unticked rows age by one republish.

## 1. Bundle + smoke

- Every awaiting sentinel in ONE `verify:deploy` run (single-quote a `$`); a sentinel that pre-exists
  elsewhere is inverted (`--expect "<OLD literal>"` must go RED).
- `npm run smoke:prod` unpiped. Transcribe the result; a red suite is replayed alone before it is a finding.

## 2. Drive the rows

- Slice each awaiting file into `sec-*.md` (`sed -n`), fill the PREAMBLE blanks, prepend a COMMON.md
  (worktree shell rules, uids, routes, testids, the rulings of record). Briefs carry the ROW TEXT
  verbatim and the exact entry points.
- One Opus agent per file or small group. Logins are disjoint per browser agent (`tech` / `tech_b` /
  `advisor` / `admin` / `parts`; TD2 for multi-player rows); API-only agents share tokens. Writers of
  per-USER or ORG-level state run in sequence, never beside a reader. Every brief: mint the agent's own RO, and clean up ONLY the ids its own POSTs returned — never "everything not in my snapshot" (12/3: wiped a sibling session's notes on shared TD2 RO 11406). Never browser-drive prod while the
  suites run.
- The `Driver` column (awaiting README) says where a row STARTS, never where it ends: `headless` →
  Chromium/Playwright or the API; `simulator` → `/ios-verify`; `📱` → the whole ladder in §3 first — a
  `📱` tag written by a PR author is a guess, not a verdict.
- ⛔ (Dave 2026-11-19) **Both forms of the iPhone app, every pass**: many technicians still use the installed
  PWA, so the pass tests it AND the App Store app (playbook step 5 in `docs/release-verification.md` has the
  detail). From `~/ro-bot/device-harness`, outside the command sandbox:
  `python3 tools/store-app-check.py smoke --udid <iPhone 17 Simulator udid> --shutdown` (about 5 min; every
  step PASS in both forms; `tools/build-shell-sim.sh` first if `build/shell-sim` is empty). Before the smoke, read
  which account EACH form holds (Profile page): the tool signs in only from the login page, so a store app left on
  another account fails every step after "open the RO" (12/17: it held Dave's TD1 login; four runs lost). Force the
  TD2 technician with `run.sh signin --sim` + `TG_FORCE_SIGNIN=1` and say so in the report. When the release
  changed layout or CSS, also `… compare --udid <udid> --appearance both --shutdown` on iPhone 17 and
  `--appearance light` on iPhone 17e and 17 Pro Max (about 40 min with the three side by side), then open every
  NEW pair in each `summary.md`. One manager-owned agent runs this while the row agents work; it holds the TD2
  `tech` login and the three Simulators, so no row agent uses those meanwhile. A phone row is driven in BOTH
  forms unless it is about one form by nature (push, deep links). A real NEW difference = evidence to Dave, no fix.
- ⛔ (Dave 2026-10-29) Missing test-org data or a test-org setting in the way is never a residue: every brief
  tells the agent to CREATE the data (a video, an MPI, a priced line, a DMS import) and to FLIP the TD1/TD2
  setting (single/multi player, a feature, Spanish, a per-user switch), run the row, restore, and report
  before/after. Sequence org-wide flips so no sibling reads that org meanwhile. That includes the both-forms phone agent: the client caches org settings for 5 min, so a feature flipped ON and back OFF on TD2 while that agent drives TD2 shows the feature's tab on the phone for up to 5 min after the restore (12/10: an Inspection tab on a store with inspections off, a false bug that took an investigation to clear). Small fixable things the pass
  finds (a stale row's wording, a copy nit) are fixed in the pass, never reported as an "observation".
- Every FAILED is replayed locally before it is written; a real one gets a fix PR plus its own awaiting
  file the same session. Re-read rows against same-batch siblings before calling a regression.
- ⛔ (Dave 2026-11-17) Texting and every other test runs on TD1 / TD2 (or the demo org), NEVER a live customer store (Kia Kinston, McGrath, …). A row written against a live store is rewritten to TD1 ↔ TD2 before it is driven.
- ⛔ (Dave 2026-11-09) A bug REPRODUCED on prod gets its fix PR in the pass, without asking, under the normal
  PR rules (a sensitive change still opens without auto-merge and waits for Dave). Only a suspected bug waits
  for his review of the evidence, and a change to what users see or a product decision goes to him as a ruling.
  Build each fix with a builder agent launched with `isolation: "worktree"` (12/17: four fix PRs built in parallel this way while the row agents ran; a subagent WITHOUT that isolation, spawned from a pool tree, cannot write any other tree: 11/17). The brief carries the evidence paths and the repro, and says NOT to arm: the manager reads the diff (name the files, check nothing live-for-all rides along), then arms with `npm run pr:automerge`. Each fix ships its own awaiting file. Copy the pass's evidence out of the scratchpad to a durable folder before writing any path into a ledger or hand-off.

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
| Playwright WebKit (`webkit-2359` = the desktop Safari engine) | Safari-engine rendering, drag, inputs, `date`/`number` quirks | any row that says "Safari" — BEFORE deciding it is Dave's |
| Playwright device emulation (iPhone descriptors) | viewport, UA, touch events, `safe-area` declarations | layout rows; never for "the keyboard rises" |
| iOS Simulator, real Mobile Safari via safaridriver (`/ios-verify`, iPhone 17 booted) | WebKit-on-iOS truth: fixed-position, momentum scroll, `dvh`, PWA install flow via Safari UI, mock camera | any row that still reads "iOS" after WebKit passed Real TOUCH rows (12/18): safaridriver dies on a real touch; drive with the pass folder's `hid` tool and read the page through the WebKit inspector (`sim-inspect.py`; scripts in `design-boards/line-list/live-pass-2026-12-18/SIM`). With two Simulators booted the stock script takes the first inspector socket, which can be the OTHER device: use the copy that takes `WIR_SOCK`. An iOS-only CSS fix is proved before its PR by injecting the committed rule into the live page here (12/18: 19 A's card shipped unseen and did nothing) |
| computer-use on the Simulator WINDOW (`request_access(["Simulator"])`, native app, full tier) | PROVED 2026-10-27: the real iOS keyboard (⌘K "Toggle Software Keyboard" once per boot, then tap the field), the Home Screen (window-chrome Home button → a standalone PWA icon), lock (⌘L) and unlock (Home twice); `simctl openurl` to load a page, `simctl io screenshot` for the whole device | every keyboard / Home Screen / lock / app-switch row, paired with a safaridriver session for rects and JS (memory `reference_ios_simulator_webdriver_recipe`) |
| claude-in-chrome (Dave's real Chrome, his logins) | real-browser Chrome with real extensions and cookies | a desktop row where headless Chromium passed but "real Chrome" is the claim |
| Gmail MCP (TD1 tech mailbox dave@ro-bot.io) | email bodies, links, timing | every "an email arrives" row |
| Read-only Firestore script (⛔ Dave 2026-11-17: auto-mode allow rule in `~/.claude/settings.json`) | any stored field on a TEST-org doc (stamps, `*_at`, ledger rows) | every row whose Expected is a stored value the API does not return. Write it in the scratchpad; import dotenv by absolute path (`/Users/davidsonders/ro-bot/app/node_modules/dotenv/config`) and `server/firebase-admin` by absolute path (it exports only `admin`: `const { admin } = await import(…); const db = admin.firestore()`; an issue's `repair_order_id` is the RO's numeric `id` field, not its doc id); wrap in `async function main()` (tsx runs it as CJS: no top-level await); run `DOTENV_CONFIG_PATH=/Users/davidsonders/ro-bot/app/.env npx --prefix /Users/davidsonders/ro-bot/app tsx <file>`. READ only, test orgs only, never print a key. Never a Dave card for this |
| Messages on this Mac, by script (⛔ Dave 2026-11-17 standing OK; Ghostty has Automation → Messages) | a real handset's STOP / START / HELP / reply texts, as Dave's number | every 📱 texting row. ONLY to TD1 +1 984 283 5916 and TD2 +1 984 333 4016, ONLY STOP / START / HELP / "ok" / "<x> check"; every STOP undone by START in the pass. Send with `osascript` to the exact number (never by clicking the conversation list: it re-sorts — the 11/17 stray STOP); read delivery from `chat.db` read-only. Anything else = ask Dave |
| Fixture changes (feature flag ON, TD1/TD2 mode flip, `mintRo`, cold-store/restore) | rows blocked by the test org's state | "the test org has it off" is never a reason — set it and test |

| Real-iPhone harness `~/ro-bot/device-harness/run.sh <test> [--sim\|--device]` (⛔ Dave 2026-11-17; XCUITest on "Davo phone" or the Simulator; README there) | the app AND Mobile Safari on Dave's real iPhone: real camera, mic (Mac `say` speaks), speaker (Mac mic + `tools/peak.py`), photo library, Home/return, permission prompts. The iOS 26.5 Simulator shell now has a test-pattern camera (`--sim` video runs) | every row that names a real iPhone, camera, mic or speaker: `--sim` first, then the device in ONE planned sitting (phone unlocked by the Mac, Auto-Lock Never, ringer on, Mac input = MacBook mic). A device sign-in replaces Dave's own session in his app: tell him and sign him back out after |
| Real Bluetooth from headed real Chrome (PROVED 12/16; Playwright `channel:'chrome'`, CDP `DeviceAccess.enable` + `selectPrompt` picks from Chrome's own device list, no hands) | Dave's real PTT mic over Web Bluetooth; his real headphones as mic and output (open them by label; CoreAudio default in/out switched and restored for "heard in the headphones", MacBook mic recording as the silence check) | every row that names real headphones or the PTT mic's menu, BEFORE a card. No brief may forbid connecting Dave's own devices from the page (12/16: that rule alone made 8 cards). On a Mac a handheld paired in macOS is listed TWICE: wait ~2 s and pick the second (LE) entry, the first always fails. Still hands: a press of a real button, headphones into the case, a walk out of range. Driver + step scripts + traps (12/17 sitting): `~/ro-bot/device-harness/ptt-chrome/README.md`: pick devices by id never by position; Chrome closes its device list when another program comes to the front (Dave must not type while it is open); a page load drops the link, navigate with pushState; Playwright fakes focus, prove the front program with `lsappinfo front`. Each hand step is its own message with ONE thing to listen for (yes / no) |
| Android emulator (`~/Library/Android/sdk`, AVD `pixel8`, Android 15, Chrome 124; Playwright `_android` over adb) | Android Chrome truth: touch, the zoom rail, file inputs, layout | every Android row. Boot headless (~12 s); ⛔ `adb shell am set-debug-app --persistent com.android.chrome` once per AVD or `launchBrowser()` polls forever — recipe in memory `reference_android_emulator_recipe` |

Not reproduced by any driver here: a Samsung device (its long-press menu), an incoming call, a real
camera or photo library, cellular. Those are the ONLY classes that go to Dave without a ladder attempt;
the card still names which one. ⛔ (Dave 2026-11-17) **A Samsung-only residue is NOT a card:** Dave has no Samsung, so
prove the Pixel 8 emulator half and close the residue `➖ closed — accepted on first user report`.

Helpers driving the Simulator never sign out a session they did not create (Dave's real iPhone is the exception: the manager signs either form in or out freely) (11/17: a Guide me agent signed out a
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
3. Ledger PR (docs-only, auto-merge via `npm run pr:automerge -- <n>`; never write "fix #N" / "fixes #N" / "closes #N" in its commit or body, write "→ #N": GitHub closes PR #N when the ledger merges — 12/8 it closed the open fix #3233): move closed files to Verified
   under one `Republish of <date>` header that carries the sha, the counts (proved / partial /
   not-drivable / failed), the judgement calls for Dave, the hand-checks page URL, and every 📱 row older
   than three republishes listed for his ruling (run it next pass, or close as `accepted on first tech
   report`).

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
- Verify the empty `checks` collection reads back with `ArtifactData` before reporting.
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
  Only what blocks the pass or the republish is asked DURING the pass. Memory `feedback_live_pass_no_ux_questions_at_end`.
- A builder's fix that mixes a switch-only change with shared code live for every store (or one that touches a
  standing ruling) is SPLIT before arming: the safe half merges, the other is a draft PR named on the pass's decisions page or in its plan (12/17: #3530 / #3532).
- Report to Dave: sha, counts, the fix PRs, what is not done, and the full list of observations with where each ended (above). Then update
  memory `reference_release_verification_queue`'s *Latest state* line only (one line; narratives live in
  the Verified history).

## Notes from the 2026-12-18 12:58Z pass (read before the preflight)

- **Preflight, two more probes.** (1) Playwright's browser: `ls ~/Library/Caches/ms-playwright` must hold the Chromium build the repo's Playwright wants (a version bump left `ui-permission-gates` unable to launch; `npx --prefix <app> playwright install chromium` is a download, so ask Dave in the preflight message). (2) Both pool trees can be held by other sessions at the END of a pass too: a failed `mkdir .claim` = `git worktree add .claude/worktrees/<name> -b <branch> origin/main`, and never chain the rest of the command after the mkdir with `;`.
- **`smoke:prod` with the lines list on at TD1:** `ui-permission-gates` pins the old RO page. While `roLinesTable` is ON at TD1, run that suite with the switch flipped OFF and put it back (`manage-org set-feature mlTaPo12wbpUtJB9GXJM roLinesTable off|on`); a red "UI #2 parts list" with the lines list in the screenshot is this, not a regression.
- **TD2 has no second technician** (`TD2_ROLES`: admin, advisor, tech, parts, multistore). Give one browser agent TD2 `tech`, the others TD2 `admin` (it passes the same write gates) or TD1 logins.
- ⛔ **A faked lock proves nothing about the camera or mic.** `visibilitychange` in Chromium, the Simulator's Home button and its test-pattern camera all passed while Dave's real iPhone failed twice (the take after a lock or an app switch recorded nothing, Walkaround and the shipped video page). Any row with "lock", "app switcher", "come back" on a screen that holds a camera or mic is a REAL-iPhone row, and its recipe always includes a NEW take after the return, not only "the interrupted clip was kept".
- **Dave may take the real-iPhone rows himself from a Hand-Checks page** (his choice 12/18, faster than a harness sitting): one page, one card per check, numbered steps, Expect in the row's words, and QR codes he scans with the iPhone Camera to open the store app on the test RO (`https://app.tenthgear.ai/repair-order/<id>?org=<org id>`; a URL-only page such as `/repair-orders/<id>/walkaround?org=…` opens the same way). Before he starts: sign the store app in as the TD2 technician with the harness (`TG_FORCE_SIGNIN=1 TG_ORG=td2 TG_ROLE=tech run.sh signin --device`, phone unlocked, about 2 min), mint the RO, keep every switch his cards need ON until his ticks are read back (`db_list` on `checks`), and publish from the session scratchpad (the artifact tool refuses files outside the working folders). Rehearse the same flows on the Simulator FIRST: on 12/18 the rehearsal landed after the page went out and two cards had to be withdrawn.
- **Known not-bugs:** the store app shell has no edge back-swipe (none configured; the Home Screen app is standalone), so "swipe back" rows are a Safari-tab matter; the upload banner is hidden on the record and review screens by design, so a normal video shows the card's "Processing", never the banner; a video left after 1 of N chapters reads "Recording" on the Video tab (a draft, parked in BACKLOG).
- **A fix that grows after Dave's "merge on green" (⛔ Dave 2026-12-18):** keep it armed and tell him what grew. Take auto-merge off (`gh pr merge <n> --disable-auto`) and ask again ONLY when the growth reaches a path every store uses AND no real-engine run has covered it; drive it first (`reference_store_shell_local_branch_in_simulator` runs a branch inside the store app shell; Android via `adb reverse`), and if that run passes, re-arm without asking.
- **A new source pin can redden main when a sibling PR merges the same minute** (#3582's "no translate on a walkaround button" met #3581's Play button): after arming a fix that adds a sweep over a whole folder, re-check `origin/main`'s Tests run once.

## Notes from the 2026-12-20 19:31Z pass

- **A fix's proof before arming is the failing repro, nothing more** (Dave 12/21: "what the hell is going on with 3667?"). Brief the Simulator agent with the exact taps that failed on prod plus ONE "unchanged elsewhere" check; when those land, arm. Bottom edges, Private tabs, emulation and sibling entry points run AFTER the merge. A real-touch Simulator try costs about 2 min (page reload) and a photo read about 3: count the tries in the brief and give Dave that number, not a guess (three estimates this pass were short by 2x or more).
- **Tap proofs include the control's edges, not only its centre.** A layout rule tied to focus moved the buttons 20pt between mousedown and mouseup: centre taps passed 40 of 40 while the top 20pt missed 0 of 12 (#3637 → #3661, #3667). Log the control's rect at every event of the tap.
- **Arming from a builder's worktree:** it has no `node_modules`, so `pr:automerge` refuses at `test:touched`. When CI's Unit & API Tests are green on the same head, arm with `-- <n> --force`; otherwise symlink the primary's `node_modules`, run, remove the symlink.
- **A Hand-Checks page with zero ticks is not "cards read".** Dave may do the cards after the NEXT republish: the hand-off block says so in words, and the next pass leaves the switches, ROs and iPhone sign-in the cards need until ticks exist. Write the restore step as "only once ticks are read back".
- **"The phone is free" is said once, after the refuter and every repro that needs it** (this pass said it, then asked for the phone twice more; a repro then found it locked). A missed device repro becomes a card, never a third ask.
- **A capture that "proves silence" is checked against a known-loud sample first:** "no sound on the phone" was ffmpeg dropping samples (fix: `-af aresample=async=1:first_pts=0`).
- **A sibling's overnight build may claim both pool trees mid-pass:** mint a named worktree for the ledger or a late docs PR, and remove it after the merge.
- **The pass ends without a hand-off suggestion** (Dave 12/21): its leftovers are in the hand-off block on main; say the session is done.

## Notes from the 2026-12-21 15:31Z pass

- **"Phone is connected" means "run one harness check so I can approve the prompt", not "start a sitting"** (Dave 12/21). His Hand-Checks cards are HIS by default ("leave them for me"). Do not launch a rehearsal of the cards on his phone (it took an hour and was thrown away); ask in the preflight message, once, whether he wants a harness sitting, and plan one only on a yes. A harness step already started when he declines: end the take and delete what it left on the card RO.
- **The layout compare needs TD2's technician to itself.** Run beside row agents, its legs fail ("open the RO", the Home Screen app's sign-in) and every screen reads NEW; three runs were wasted. Run all three Simulators AFTER the row agents, one at a time, about 35 min each: say so in the first time estimate. A Feedback tab left dragged in one form reads NEW on every screen of that device.
- **Estimates:** a Smart video make queues 4 to 5 min when several ROs make at once, and a store-voice save remakes EVERY unsent video on open TD2 ROs (yesterday's leftovers included). Give the Smart video groups 60 to 70 min each, and the pass 4.5 hours, in the preflight message.
- **A fix that loosens a check on what the customer hears or reads** (the take check, the script check): the builder's brief names up front what a valid replacement IS (same first letter, bounded length, no number, no word used elsewhere) and the negative cases that must still fail. "Any 1 to 3 words" was blocked by Codex (#3681), the same class that blocked #3650's first round.
- **Brief facts that were wrong or missing:** the second TD2 advisor's address is `E2E_TD2_ADVISOR2_EMAIL` in `.env.test` (never type an address; a wrong one locks the login with TOO_MANY_ATTEMPTS); Playwright 1.66 wants WebKit 2405 (installed 2026-12-22 with `npx playwright install webkit`; after a Playwright bump, run that again before the pass instead of launching an old build by `executablePath`); opening a customer link counts as "sent" and locks that RO's video; every edit to an awaiting file is made with the Edit tool; nothing is ever created inside `docs/` but the awaiting files (an agent left `node_modules` and `.env` symlinks there: check `find docs -type l` before the ledger commit).
- **The ledger agent** works from a `PASS-NOTES.md` the manager writes (build, smoke, per-agent facts, fixes, org state, follow-ups) plus the awaiting files, after `git merge origin/main` on the ledger branch (fix PRs add awaiting files mid-pass). It counts rows with `grep -c`; never quote a row count to Dave from memory before that.

## Don'ts

- Never add a `###` under the main doc's *Awaiting republish* heading (`check:awaiting-anchor`).
- Never rewrite the Verified half; append-then-move, and on a same-anchor conflict take main's structure
  and re-add only your own moves.
- Never flip an org-level prod setting from an agent brief without Dave's word (the classifier denies it;
  re-wording the brief is not the fix).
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
