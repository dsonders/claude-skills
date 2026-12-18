---
name: user-feedback
description: Work through in-app feedback emails from store users (techs, advisors, parts, admins) for the RO-bot app, from the email to a sent reply. Finds unanswered "Feedback:" threads, splits each comment into points, checks them against the code, builds a review board, investigates bugs read-only, routes each fix (build now / plan / backlog), makes carefully annotated images, drafts the reply as a Gmail draft, and logs it in Notion Support Replies. Use when Dave says "user feedback", "review the feedback", "review <name>'s feedback", "answer <store>'s feedback", or invokes /user-feedback.
---

# /user-feedback: from a store user's feedback email to a sent reply

Built 2026-12-11 from the Evan Little (McGrath Audi Morton Grove) session: two emails, a review board, a timeline
board, a matcher fix (#3344), a plan doc (status checklist) and two replies. Every rule tagged ⛔ is a correction
Dave made in that session.

**Dave stays in the loop at four points only:** rulings on the board (step 4), approving each fix route (step 6),
approving the images (step 7), and pressing Send. Everything else runs without asking.

Works from the app repo (`/Users/davidsonders/ro-bot/app`); PR work follows `app/AGENTS.md` (pool worktree, branch,
`npm run pr:automerge`).

---

## 1. Collect the feedback

**Which threads.** Gmail search, inbox AND archive:
`from:notifications@ro-bot.io subject:"Feedback:"`. Subject shape: `Feedback: <store>, <screen>`.
- **Unanswered** = no message in the thread from support@tenthgear.ai. Dave replies in the same thread, so a support
  reply is the "done" marker.
- **Re-queue** a thread where a store user wrote AFTER our last support reply (12/11: Evan's "ALL ON ONE SCREEN"
  pushback arrived on a thread that looked done). Check the newest message's sender, not just "has a reply".
- **Every store except the test stores** (Test Dealership 1, Test Dealership #2), unless Dave names them (⛔ Dave 12/11).
- Narrowing: "review Evan's feedback" / "review McGrath feedback" limits to that person or store.
- **"You said it would change and it hasn't"** (12/18, Evan): list EVERY promise made to that person across all their threads, then read THEIR data in prod (read-only) for each one: did the fix reach them, did they use the feature. Answer from that, not from "the PR merged".
- Runs when Dave starts it. No schedule yet (call made 12/11; revisit after a few clean runs).

**Read each email.** The body carries From (name, role, email), Store (org id), Screen, RO, Page (`/repair-order/<id>`),
screen size, browser, When, then the comment. Download the screenshot attachment
(`download_gmail_attachment`) into its own new scratchpad folder.

**Split the comment into every separate point**, word for word. ⛔ 12/11: Evan's second email was read as "duplicates"
only and "everything under one screen" was missed. List the points back before going further.

Map the store to its org id from the email body; store-specific memory lives in MEMORY.md (McGrath = `nfvt6fX8…`).

## 2. Check each point against the code

For each point:
- **He means:** the request in plain words.
- **Today:** what the app does now. Check the code: who can do this, in which state, and whether it already exists.
  ⛔ 12/11: the "all on one screen" list already existed behind the "Approved lines completed" strip's arrow.
- **Already ruled or planned?** grep `docs/plans/`, `docs/overnight/BACKLOG.md`, memory and the Support Replies
  database (step 8) for earlier feedback on the same thing.
- Name the exact field or control ("story notes", not "notes").

## 3. Build the review board

One Design canvas per email (memory `feedback_copy_ruling_one_place_on_canvas`):
- His screenshot, his comment word for word, numbered markers on the screenshot.
- ⛔ Each note carries the SAME marker as the spot it explains, never a parallel numbered list
  (`feedback_board_marker_notes_match`). Note shape: **He means / Today / Recommendation**.
- A marker only where a call is needed; the pick and its alternatives beside it.
- Publish and `open` it for Dave.

## 4. Work through Dave's questions on the board

- Answer every question from the code or the data, never from memory.
- A UI choice gets a frame per option with real data, nothing invented, at the real container size (global CLAUDE.md
  "UI/UX questions always carry a visual").
- Write each ruling where it belongs (plan doc, BACKLOG.md, or memory) in the turn it is made, ⛔ verbatim.

## 5. Investigate, only when something went wrong

Pick the row and say which one and why; Dave can overrule.

| Kind of feedback | Do this |
|---|---|
| "The app did something I didn't do or expect" (a line appeared, a status moved, a value changed) | Read the store's data and build a timeline table. More than one person in the story → also a step-by-step timeline board. |
| A request or preference (layout, filter, wording) | No timeline. The review board alone. |
| "This is broken" on one screen, no history behind it | Try to reproduce it; show the evidence; no timeline. |

Rules:
- ⛔ Store data is **read-only**. Never touch a live store's settings or data.
- Admin scratch scripts: try once; if denied, hand Dave the exact `!` command (memory
  `reference_scratch_script_app_key_blocked`). Firestore composite-index errors: drop the where-clause, `.select()`,
  filter in memory.
- Timeline table: when, who, what happened, where in the product (the exact button or field).
- Timeline board: what each person saw at each step; every step has a "Problem at this step" box that says "None" when
  nobody erred; the step where it broke is marked.
- ⛔ The person who sent the feedback is never framed as at fault.

## 6. Route each fix (recommend one, with a one-line reason; "ok" is the whole answer)

- **Fix it now, in this session** when ALL hold: the cause is clear; one area and one small PR; no screen design
  waiting on Dave; a test or eval can prove it. An AI change runs old-vs-new on the eval first (narrowed with
  `EVAL_CASE=` while iterating, one full run). 12/11 example: the duplicate check reading story notes (#3344).
- **Plan, hand off to a new session** when ANY holds: it needs Dave's rulings on how it looks; several PRs; touches a
  screen other sessions are changing; this session's context is heavy. Write `docs/plans/<slug>.md`. 12/11 example:
  the status checklist.
- **Backlog** (`docs/overnight/BACKLOG.md` Needs-grooming): one person asked, small impact, nothing broken.

## 7. Make the images (⛔ Dave 12/11: "careful cropping, highlights and arrows. This shows real care.")

Model: Dave's three images to Evan on 12/11 (dashboard view switch, status checklist, "Approved lines completed"
before/after). Every image follows all of these:

1. **One control per image, cropped tight.** Only the control and a few pixels around it: the "All my ROs / Waiting on
   Me / Waiting on Others" row alone; the checklist alone. Never a full screen, never a loose crop.
2. **In the state the user will use, with their own example.** The checklist open with Repairs Complete and Vehicle
   Picked Up unchecked and the button reading "Hiding 2 statuses", because that is what Evan asked to hide.
3. **A red rounded box on the exact spot** to tap or read.
4. **Before → after** when tapping opens something: the closed control boxed in red, a red arrow down to the same
   control opened.
5. **Demo or test-store data, never a store's customers.** A demo RO (2015 Honda Accord), never the sender's real RO,
   customer name or VIN.
6. **Shown small** in the email: about 160–380 px wide.
7. **Only what exists or is ruled.** A screen Dave has not ruled on gets no image: it reads as a promise. A ruled but
   unbuilt design may use a crop of the ruled mock. ⛔ 12/18: a mock sent that way must use the store's REAL names (read the
   store's own statuses first; the 12/11 mock named a status McGrath does not have), and once the control ships the
   next reply carries an image of the real control and says where it sits.

How to make them:
- Set up the state in the RO page mock harness (`~/Documents/ro-page-mock-harness`, memory
  `reference_ro_page_mock_harness`; re-point its hard-coded paths first) or a test store (TD2 is always open for tests),
  then Playwright-screenshot the element (`locator.screenshot`) at device scale 2.
- Annotate on an HTML page: the crop(s) as `<img>`, the red rounded box and arrow in SVG/CSS (red `#dc2626`, ~3 px
  stroke, ~8 px radius), then screenshot that page. No hand-drawn look, no text labels inside the image.
- Put each image in its own frame on the board for Dave's OK before it goes in a draft. `open` the files too.
- ⛔ 12/11: a loose crop of the sender's own screenshot is not good enough; build the image from the real control.

## 8. Draft the reply

Before drafting:
- ⛔ Re-read the sender's ORIGINAL email and EVERY marker on the board. Answer every point; when the board says the
  thing already exists, point them to it with an image instead of promising a build.
- Read the Notion "Messaging / Comms Library" page, section **"How Dave writes support replies"** ONLY (never the
  prospect section), and the recent rows of the **Support Replies** database
  (data source `collection://433d29c3-4d64-8119-9c2e-000bafbe86ee`). Also memory
  `feedback_tech_feedback_reply_style`.

Shape:
- "Hi <first name>," … signed "TenthGear Support".
- ⛔ Very short: techs don't have time. A fix = 1–2 sentences: what was wrong in one clause, that it's fixed, when.
  No mechanism walk-through.
- Owns a bug plainly ("You were right, and it's fixed.").
- The exact action in the screen's own words, quoting labels, with the image placed right there.
- A date only for something merged; "with our next update" means it must be republished by then (flag it).
  Say what is NOT retroactive.
- Ends "Is that what you had in mind?" when offering an existing feature or a design; warm close; no sales next step.
- ⛔ 12/18: never "you won't see that problem again" for a fix the app makes by judgment (a matcher, a namer, a model
  call). Say what it covers.
- ⛔ No em dashes.

Deliver as a **Gmail draft reply in the same thread** (`create_draft` with the thread id), images inline. Dave reviews
and sends. Show the draft text in chat too. Dave edits drafts in Spark, which replaces the draft's id: `list_drafts` for the
thread before any change, never delete or overwrite his, and since `update_draft` strips inline images a revision is a
NEW draft (say there are two) or a paragraph for him to paste.

## 9. Close out (after Dave sends)

- Read the sent reply from the thread. Where Dave changed the draft, note what changed and fold the lesson into the
  "How Dave writes support replies" section (edit in place; prune, don't pile up).
- Add a row to **Support Replies**: Situation, They said, Our reply (Dave's sent words), Kind, Role, Store, Screen,
  Images (what each showed), Outcome = Pending, Sent, Thread (link), Notes.
- When a store user later replies, update that row's Outcome (Thanked / done, Pushed back, Follow-up needed) and quote
  them in Notes; the thread re-queues per step 1.
- **Log it in the UX bible** (Dave 2026-12-12). Read memory `reference_ux_bible_notion.md` for the ids and field rules,
  then add one row to the Notion **Observations** table per point in the comment, and one per substantive user reply in
  the thread: Their words (verbatim), Valence, About, Evidence type, Person, Role, Store, Date, Call type = User call,
  Source type = In-app feedback, Source = the Gmail thread link, Context = screen + device + what step 2 / 5 found
  (bug, a feature they could not find, or a real gap) + what was replied or fixed, Pattern = the best existing pattern.
  Skip a thread whose link is already a Source there, except to add a new user reply. A new person needs the Person
  option added first (the ALTER must restate every existing option or the omitted ones are deleted). Skip Test
  Dealership threads. Then open the Patterns board and report any pattern whose Evidence level crossed from Signal to Strong.
- Every promised fix has a merged PR or a plan doc, AND a file in `docs/release-verification/awaiting/`, server-only
  and eval-proved fixes included (12/18: #3344 had none, nobody checked the live store, the technician told us). A merged fix the reply promised "overnight" / "next update" needs a
  Replit republish: say so. A fix that can only be proven live gets its file in
  `docs/release-verification/awaiting/`.
- Report: what was sent, what is waiting on Dave (republish, rulings), and where each parked item lives.

---

## Rules that hold throughout

- Split every point; answer every point.
- Board notes carry the same marker as the screenshot.
- Name the specific field or control.
- No invented UI or data in mocks; no image of an unruled design.
- The sender is never at fault.
- Store data is read-only; only Dave runs production writes.
- Replies short, no em dashes, no Dave personal details anywhere outside the email itself.
- Questions for Dave go in 🟡 DECISION NEEDED blocks at the end of the message.
