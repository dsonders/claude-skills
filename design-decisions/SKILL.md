---
name: design-decisions
description: Build a design decisions page for new UX - ONE page of numbered questions, each stating the situation and showing 2 or 3 options side by side as real prototype screenshots, with the recommended pick marked and a one-line why. Dave answers "1 A, 2 B"; the answers are applied to the prototype and the page is republished with open questions on top and applied frames below. Use when designing new UX with 3 or more open choices, when Dave says "design decisions page", "design decisions", "pick list", "design options page", "mock up options for me to choose", "let me pick", or invokes /design-decisions. Not for reviews of built screens or screen-text rulings (Design canvas), and not for one or two questions (sketch in the message).
---

# /design-decisions: one page of design choices, answered by number and letter

Built 2026-12-15 from the RO page "open line" round: 15 questions answered in three passes. Dave: "I really like
the way you created that page ... I want to make that a standard practice when we're designing new UX."
Rules tagged ⛔ are misses from that round.

## When

| Situation | Use |
|---|---|
| New UX, 3 or more open design choices | this skill |
| One or two questions | this skill too (⛔ Dave 2026-12-22: "When there are design decisions to make, use /design-decisions"); add them to the epic's open page as the next numbers when one exists |
| Review of built screens, or screen text Dave may edit | ONE Design canvas (memory `feedback_copy_ruling_one_place_on_canvas`) |
| Backlog triage | `/groom` |

Each option is a real rendering, never a hand-drawn sketch. Use the cheapest source that shows it truthfully:

| What exists | Source of the pictures |
|---|---|
| A clickable prototype | a switch per option, shot from the prototype (best: the pick is already built when he answers) |
| Only the real app | a screenshot of today's screen, plus each option as a static HTML mockup of that screen at the same size. Cheaper and truer when a mocked-page harness exists: run the real page and draw the new piece INTO its DOM (clone a neighbouring tile or row, change its icon and words), then shoot (12/18, `design-boards/walkaround-build-decisions/harness/q1.mjs`) |
| Nothing yet | static HTML mockups, one per option, with real data at the real container size |

⛔ Before marking a pick on "should X show on surface Y", run surface Y and look for a shipped equivalent: it decides the pick and belongs in the situation (12/21: customers already got a chapter row on a Chapters video, which flipped my pick). When one exists, draw the option by feeding the mocked API the shape the equivalent already renders, so the frame is the real component. A step picture composed in HTML is loaded from a file, not `setContent` (its `file://` images come out blank).

With no prototype, steps 2 and 9 change: "mock" means write the static mockup, and "apply" means the winning mockup becomes the start of the prototype or the build's reference.

## Steps

1. **List the choices.** Walk the build ahead and write down every design question it will hit. Drop any a ruling, `design.md` or a shipped pattern already answers; decide the small reversible ones yourself and list them as calls made.
2. **Mock every option in the prototype**, behind a switch (a query or hash flag per question), so each option is a real state that can be shot again later.
3. **Shoot each option.** Desktop at the customer window sizes from the project's design doc (default 1920×911, 1536×730, 1366×650); one size per question is enough unless width is the question, then show the pick at all three. Phone frames for phone screens. PNG only. Dev-server shots: hide `astro-dev-toolbar` (or the framework's overlay), and scroll each section into view and wait before shooting, or below-the-fold lazy images come out blank.
4. **Write the JSON** (shape below) in a folder holding `decisions.json` and `img/`.
5. **Build:** `node ~/.claude/skills/design-decisions/scripts/gen-design-decisions.mjs <folder>/decisions.json` → `<folder>/index.html`. It exits 2 and lists problems (missing image, crop outside the image, no situation, no pick, no why).
6. ⛔ **Open the page and look at every frame** before the link goes out. An empty or mis-cropped frame is a failed page.
7. **Publish** as a private artifact (claude-artifacts `publish_files`: `index.html` plus every file in `img/`; read its `guide` first in a new session). Republish: `get_artifact` for the live version, `list_files`, send only changed files. Publish from a copy under the session scratchpad: files elsewhere are refused. ⛔ Artifacts belong to the Claude account that published them: after an account switch `get_artifact` answers "not found", so publish a fresh copy (every file) and give him the new link.
8. **Hand it to Dave:** the link, then one 🟡 DECISION NEEDED block per question, same numbers as the page, each with the recommendation. When he is away from the session, also email him the link with the question count (Dave 12/24: "send me an email when it's time for me to make design decisions").
9. **Apply his answers:** bake them into the prototype (make each pick the default, delete the losing switch), reshoot, write each answer into the plan doc as a ruling with his words and the date.
10. **Republish:** still-open and new questions on top; one group with `"applied": true` below showing the frames as now built. Nothing open: set `"done": true`. Keep each round's JSON as `decisions-<date>-<round>.json`.

## Writing a question

- ⛔ **Situation first, in plain words:** who is on which screen, doing what job, and what goes wrong or is undecided. A question Dave cannot answer without asking back is a failed question (question 7 came back: "Explain the situation more clearly").
- ⛔ **Draw it for the person who uses that screen.** Check the role before mocking (question 10 was drawn for an advisor; it was the technician's phone).
- ⛔ **A settings question starts from what that person has an opinion about, not from what the app could store** (12/18, required items: options with photo counts per item came back "overly specific ... a manager might have a POV about what items are always included, but not HOW they are included"). When an option lists things to choose from, draw the real full list with its natural groupings, not three samples ("needs to be more comprehensive").
- ⛔ **A surface with a shipped sibling that shows the same record** (the list row for an open line, the list item for its detail card): one option is always "follow the sibling's design", as a real frame, and before drawing card variants ask whether the existing row can carry the notice with no card (12/25: question 7 came back "None of the options presented ... use the design currently implemented on the line list"; questions 3 and 4 came back as "make the items in the list the notification").
- One decision per question. Title is the question itself, in words he sees on screen, never a label I coined.
- 2 or 3 options, labelled `A · short name`. Each note says what the user does and that option's cost or limit.
- Exactly one option marked as my pick; `why` is one or two sentences that also say why not the others.
- Real data, the real container's size, no annotations or "new" markers inside a frame. Crop to the part that differs, same crop across a question's options.
- ⛔ **Every option of a question shows the SAME record** (same repair order, customer and lines); only the choice differs (12/18: "A shows an oil change and an alignment but B shows AC and brakes. What am I not getting here?").
- ⛔ **When the difference is small, ring it:** a drawn shape on the spot that differs plus a tight crop, and the intro says the shape is not part of the screen (question 82, 12/18: "very difficult for me to find the differences ... Point them out with drawn on shapes").
- ⛔ **A situation names roles (advisor, technician, admin, customer), never people's names, and fits in two short sentences** (question 80, 12/18: "too complicated ... use user type, not human names").
- ⛔ **The situation is a workflow a store really follows, not how a test made the state** (12/23, question 7: "technician does the work, then scores it green" came back "doesn't seem very plausible"; the live pass had made the state by re-scoring by hand). Name from the code how a store reaches it; if only a correction or a test step does, say so or drop the question.
- ⛔ **A frame's data is a state the app can reach:** read the writer before drawing it (12/18: counter-sold lines drawn with prices; they arrive approved with no price).
- ⛔ Numbering is stable across rounds: an answered question keeps its number, new ones get the next number.
- ⛔ **"As built" and "today" are claims: prove each by running it** (a real tap, swipe or reload on the prototype or mocked page) before it goes in a situation or a frame. Reading the code is not enough (question 18, 12/17: the page said a swipe did nothing on the dark top; it already worked there, the builder found it).
- ⛔ Read his answers against the page as he saw it. An answer that fits no question on the page is read by best match and reported as an assumption.
- ⛔ **A state that already ships and is rare:** say in one line when it happens and what the user does about it, and make "take it off this screen" one of the options, before asking where it goes (question 30, the "Restored" note: "I wouldn't understand what it meant or why I needed to know. Do we need it?").
- A choice about SOUND (a spoken line, a beep) has no picture: ask it with the screen frame as context, and give him a local page with a Play button per line (`speechSynthesis`, opened in Chrome) so he rules by ear.
- After a bulk rename of a term he changed, re-read every sentence that QUOTES the old term (a blanket replace turned "X replaces Y" into "X replaces X", 12/15).
- ⛔ **A manual step users are known to miss** (a button that must be pressed for the real outcome to happen): before asking where the button goes, make "the app does it, no step" an option, and read what else the step does today (question 47, "Save & Create Lines": "We need to redesign this workflow so that there is no manual step ... Too many techs miss the button").
- ⛔ **A cost is something the person using the screen would notice.** Work the build has to do is not an option's cost; if it matters, say it as build work and say what the user would see (12/18, question 7: "B needs an undo every time he changes a color" came back "What do you mean?"; he picked B once the three visible effects were listed).
- ⛔ **An option's cost is a full sentence a store person would say**, never my shorthand ("as today", "counts as done", "the check is dropped"): name the screen, the person and what they see (51 and 52 both came back "I need to understand what you mean by ...").
- ⛔ **A new screen with many open choices, phone above all:** he may need to click it before he can answer ("Before I can answer these questions I need to see what the tech's mobile UX feels like", 12/15). Build a rough clickable prototype with one switch per open question; delete each switch as it is ruled. In it, a job the app already does shows the shipped look: a placeholder reads as a proposal.
- ⛔ **Frames are designed, not assembled** ("unrefined, unresolved, undesigned ... haphazardly placed", 12/15, on a screen's header): give each new surface a hierarchy pass before it goes on the page, and show the everyday case beside a hard case (longest name, a set badge, the state with no button).
- Text inside a frame follows the title rule: the shipped screen's words and icons, never a label I coined. A word I had to invent is listed as my call.
- A BEHAVIOUR question (what the app does at a moment, no new screen): each option is one picture holding 2 or 3 steps under each other, a one-line caption above each step, shot from the prototype with the shipped dialog, toast or card drawn over it. Use ONE customer name across every frame, and state today's behaviour and any real count in the situation (round 7, 12/16: four of six answered in one pass).
- A follow-up he asks inside an answer ("where does X live?") becomes a new numbered question on the next round, with frames.

## The JSON

```json
{
  "title": "Open line: choices to make",
  "pageTitle": "optional browser-tab title",
  "description": "optional one-line page description (generic, no private names)",
  "intro": ["What the pictures are.", "What is already ruled and what is left."],
  "done": false,
  "groups": [
    { "group": "Advisor: the open line",
      "questions": [
        { "id": "1", "short": "Approve / Decline",
          "title": "Where do Approve and Decline live on an open line?",
          "situation": "An advisor opens a line that is waiting for the store's OK. ...",
          "why": "Same place the technician's one action lives. B hides the buttons when ...",
          "options": [
            { "label": "A · In the top bar", "pick": true, "img": "Q1-A.png",
              "crop": [426, 48, 1110, 420], "width": 760, "tag": "1536 × 730",
              "note": "The buttons take the spot where Mark complete sits." },
            { "label": "B · Beside the line total", "img": "Q1-B.png", "crop": [426, 48, 1110, 470] }
          ] } ] },
    { "group": "Applied", "applied": true, "questions": [ ] }
  ]
}
```

- `crop` = `[x, y, width, height]` in image pixels; omit for the whole image. `width` = shown width in px (default 760; never scaled up).
- `applied: true` on a group: its questions are not counted and need no pick. `done: true`: nothing is counted.
- The header line "N questions. Answer by number and letter" is written by the generator.

## Done when

- [ ] Every open choice is on the page, or listed as a call I made.
- [ ] Generator exited 0 and I looked at every frame.
- [ ] Dave has the link and a numbered DECISION block per question.
- [ ] After answers: prototype, plan doc and page all show the same rulings.

## Worked example

`/Users/davidsonders/ro-bot/design-boards/line-list/gallery/`: the four `gallery-2026-12-15-*.json` round files show a page moving from 14 open questions to all applied.
