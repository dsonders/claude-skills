---
name: data-flows
description: Draw "today vs proposed" data-flow diagrams for a behaviour of the RO-bot app - how each field of a record (a line's name, Complaint, Cause, Correction, notes, customer text) gets filled step by step, who or what fills it, and what the customer and the DMS end up seeing. Lists the cases from code and real store data, walks every case by hand on the live test store before drawing "today", draws the "proposed" flow from Dave's rulings and existing design patterns, puts open questions beside their frames on the design canvas, and ends in a plan doc. Use when Dave says "data flows", "flow diagrams", "walk the cases", "how does this text get made", "draw current vs proposed behaviour", or invokes /data-flows.
---

# /data-flows: today vs proposed flow diagrams, verified by hand

Built 2026-12-14 from the RO-line text session (inspection-made, hand-made, internal, pay-type-switch and imported
lines; plan docs `inspection-line-text-flow.md` and `hand-made-line-text-flow.md`). Every rule tagged ⛔ is a
correction Dave made in that session.

**What it produces:** on the ONE design canvas, a row per case: a "TODAY, VERIFIED" frame on the left and a
"PROPOSED" frame on the right. Then Dave's rulings, then a plan doc. No code.

**Dave stays in the loop at three points only:** agreeing the case list (step 2), reviewing the proposed frames
(step 6), and ruling on the questions beside them (step 7).

## Use it for / not for

- Use: a behaviour where data passes through several hands (person, automatic step, AI writer) and lands on more
  than one surface (staff page, customer page, DMS), and Dave wants to see and change the rules.
- Not for: screen layout (design canvas mockups, `/ui-design`), a single bug (`/deep-debug`), backlog ballots (`/groom`).

## Principles

1. ⛔ **"Today" is drawn from a run, never from reading code.** Frames drawn from code alone were about 70% right;
   the by-hand run overturned 3 of 5. Read code to find the cases and the levers, then run before drawing.
2. ⛔ **Realistic examples.** Use text from the store whose workflow matches the case (Kia Kinston for customer
   pay, McGrath for internal recon). If one store's data confuses the picture, switch stores or make up plain
   examples and say so on the frame.
3. ⛔ **Every frame is complete end to end**: the start, each person's tap, each automatic step, every customer
   surface (estimate and final report), and for proposed frames the DMS box. A step where nothing is written
   still gets a dashed "nothing written" chip. Dave caught missing columns and a frame that stopped mid-flow.
4. ⛔ **Every case gets both frames**, also when nothing changes ("no change proposed" is a frame, not a gap).
5. **Proposed = rulings applied as they stand.** Where a rule produces a bad result, draw the bad result, mark
   the spot, and ask. Do not quietly draw the fix.
6. **Say what each frame is made of** in its caption: "run by hand on the live app, test store, <date>", or
   "sample text written to the proposed rule, not produced by the app", plus any shortcut taken.
7. Every standing rule of Dave's applies (one canvas, look at a visual before calling it ready, questions in a
   🟡 DECISION NEEDED block at the end, plain language, no labels coined by me in a question).

## Workflow

### 1. Ground in code and data (read-only)

- Find every entry point that creates or changes the record, every writer of each field, and every reader that
  shows it to a customer or sends it out. Note the exact conditions (`markCompleteStoryStep`-style decision
  functions are the levers).
- Count real patterns with a read-only Firestore probe (org-filtered, newest N, sorted in memory to avoid a
  composite index). Group by which fields are filled and by whom. The counts decide which cases matter.

### 2. List the cases and agree them with Dave

A case = one starting state + one path. Cover: each way the record is born, each pay type that behaves
differently, the "nothing entered" case, an edit after a later step (after approval, after completion), a type
switched midway, and imported records. Say which pay types you would leave unchanged and why. One table, then ask.

### 3. Walk every case by hand on the test store

Copy `scripts/run-cases-example.mjs` and adapt. It uses `__tests__/workflow/live-pass/lib.mjs` (TD1, throwaway
ROs via `mintRo`, real page driven with Playwright as tech / advisor, API reads as advisor).

- After EVERY step snapshot every field of the record and what the customer preview returns; log to
  `log-<case>.json`; screenshot after each tap.
- Known obstacles and their honest workarounds (state each in the report):
  - No microphone: save a dictated note through the request the mic makes (`POST /api/issues/:id/notepad-items`, `textSource: 'voice'`).
  - Public customer page is rate-limited (20 per 10 min): read `/api/owner-page/preview/:roId` as the advisor.
  - Customer approval: the customer's own `/respond`, after every line has labor hours.
  - An RO with no lines has no pencil: mint with a starter line.
  - Internal lines need the store's approval before Mark complete shows.
  - A completed tab cannot be opened by the caret selector: note the case as not run.
- ⛔ Sibling check first: `ListAgents`; if another session is running a live pass, tell it which logins and RO
  ids you are using, and message it when you are done.
- Close every RO you minted (check the dealer RO tag before closing; never close one that is not yours).

### 4. Draw "today"

Write a panels file (see `scripts/panels-example.mjs` for the format and every column type), then:

`node ~/.claude/skills/data-flows/scripts/gen-flow.mjs <panels.mjs> <out-dir>` (from the app repo).

- Text in chips is copied from the run logs, word for word.
- Colours carry meaning: teal = a person's words, purple = written by AI, yellow = fixed text from the app,
  dashed grey = nothing written. Arrows: copied as is / AI writes from / app builds from / shown to customer.
- Fix every `MISSING <id>` the generator prints. Read each PNG at full size before publishing.

### 5. Draw "proposed"

Same panels file, one proposed panel per case. Apply, in order: Dave's rulings for this area (memory + the plan
docs), `design.md`, then the closest existing pattern in the app. Purple sample text is written by me to the
rule and labelled as such. End each proposed frame with the DMS box.

### 6. Put both columns on the canvas

- Upload the PNGs (`upload_asset`), one `.dc.html` per frame from the image template, publish with `publish_files`
  (patch), then add positions with `edit_version` on `project/canvas.json`.
- ⛔ Never force a publish over a conflict. Re-read `canvas.json` (Dave moves and deletes things while you work),
  take positions from the live copy, and add or edit only your own entries.
- Layout: today column and proposed column side by side, one row per case, a heading note above each column.
- `open` the canvas at the first new frame.

### 7. Questions beside their frames

- After Dave reviews: list only real decisions. A question that only confirms what an approved frame shows is
  not a question (⛔ Dave asked which of seven were real; two were not).
- Each question gets a numbered orange marker on the exact chip (`MK(n)` in the panels file) and an orange note
  beside the frame carrying the same number, the question and my pick. The chat message names the frame and
  where to look.
- If asked "how would the app know X", check real data before answering (a read-only count beats a guess).
- On each ruling: redraw the frame, remove its marker, caption it "ruled <date>", save the ruling to memory.

### 8. Write the plan

A docs-only PR (`docs/plans/<area>-flow.md`): the rule in one paragraph, numbered rulings, the case table, what
today's app does, what has to change (files named), what is open and what was not run. Arm with
`npm run pr:automerge -- <n>`.

## Done when

- [ ] Every agreed case has a verified "today" frame and a "proposed" frame on the canvas.
- [ ] Each frame's caption says how it was made; shortcuts and cases not run are listed in the report.
- [ ] Every test RO minted is closed.
- [ ] Open questions sit beside their frames with matching markers; rulings are in memory.
- [ ] The plan doc PR is open and armed.

## Files

- `scripts/gen-flow.mjs`: the frame generator (panels file in, one PNG per panel out).
- `scripts/panels-example.mjs`: the 12/14 panels, as a format reference.
- `scripts/run-cases-example.mjs`: the 12/14 by-hand runner, as a starting point.
