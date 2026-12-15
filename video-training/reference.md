# Video Training: traps and mechanics

Each entry cost at least one wasted run (2026-09-29 onward). Read the section for the step you are on.

## Capturing the app

| Trap | Tell | Do this |
|---|---|---|
| Phone and desktop twins | `strict mode violation ... resolved to 2 elements` | Select `[data-testid="x"]:visible`, first match. `vt.tid` does it. |
| A frame taken too early | Counts read zero, labels in italics | Wait for the element, then a short settle (1 to 3 s). The tab label arrives seconds after a repair order opens. |
| The page scrolls inside `<body>` | `window.scrollTo` does nothing on the RO page | `document.body.scrollTop`. |
| Press and hold in a touch context | Nothing records | `page.mouse.down()` and `up()` drive it. Hold 900 ms before speaking. |
| First mic press only asks permission | No recording on the first hold | Grant `microphone` on the context. `vt.phone` does. |
| Same number on a retake | 409 on save | A new RO number per run. Render a new paper RO for it. |
| Same VIN already open | A match dialog blocks the save | Tap `ro-intake-vin-create-anyway`. |
| The scanner copies print noise | "OP CODE: DIAG" inside the complaint | Keep the sample sheet clean. |
| Story generation takes 8 to 20 s | Timeouts | Wait on the `generate-all` and `analyze-completeness` responses, never on a sleep. |
| Never wait for network idle | The wait burns the whole timeout | The app polls. Wait for elements. |

## Footage

- **The browser's screencast and Playwright's `recordVideo` both capture at 1x** (390 px wide) whatever the device scale. Scaled into the phone frame it is blurry. `Page.captureScreenshot` with `clip: { ..., scale: 2 }` returns 780 x 1688 at about 30 frames a second. Without the `clip` it also returns 1x. `vt.recorder` does this and resamples to a steady 30 fps.
- Frames are saved as `f00000.jpg` upward. `footage.runs` is a list of `[firstFrame, frameCount]`. Several runs are joined with hard cuts; a cut inside a waveform or a spinner is invisible.
- The finger marker (`vt.touchOn`) is drawn into the page. Turn it off before a still.
- **Never take a page screenshot while `vt.recorder` is running** (2026-10-03): the still comes out tiled and garbled while the clip frames stay clean. Shoot stills before `start()` or after `stop()`, or take the still from the clip: `ffmpeg -i footage/<clip>/f00160.jpg frames/<name>.png` (780 x 1688 is enough for the 670 px phone on a card), at a frame before the finger marker appears. The boxes the capture wrote stay valid (they are CSS px).
- A recorded clip and its stills can share one run at dpr 3: the recorder's `clip.scale` is in CSS px, so it still returns 780 x 1688 at 30 fps. One run = one RO for both.
- Footage cards lose their callouts: the card is drawn with the phone screen cut out and the clip plays underneath. If the narration points at something, keep it a still or add the pointer to the clip.

## Taps, sync and continuity (Dave 2026-10-05)

- **Every tap shows a finger.** Recordings draw it (`vt.touchOn`). Still cards get the same marker drawn by build-video: `"tap": { "at": [x, y], "word": "tap", "hold": 0.9 | "end" }` puts it on the control when the narration SAYS that word (Whisper word times, cached in `narration/words.json`).
- **A clip's tap lands on its word:** `footage.sync: { frame, word }` holds the first frame or delays the voice so that frame plays on the word. Without it the voice drifts ahead of the screen (Dave heard it from card 11 on).
- **Every action a line names gets its own sync point** (`footage.events`: `{ frame, word }` ... `{ frame, end: true }`). With one sync point per card the take ran 2 to 4 times longer than the voice and every later action fell behind it (Dave, v5: "the VO is running well ahead"). build-video remaps the take: 1x with a hold just before each finger lead-in when there is time, up to 2x speed, past that a jump cut; the card lasts as long as its narration plus a short tail, never the raw take.
- **A callout during footage:** `footage.rings: [{ box, word }]` draws a ring from that word on (the WARRANTY label on card 8).
- **Record a part as ONE continuous take** and cut cards from `marks.json` (`capture-parts-3-4.mjs` + `cut-parts-3-4.py` in the story-writer project). Separate clips per card leave visible jumps between them, and a card's clip must start on the action its narration names, not the one before.
- After a photo is saved the app opens Story Notes by itself and scrolls to the new note: there is no header to tap.
- The 3C cards are a SIDE-scrolling row: gliding the page down lands on the Complaint. Slide the row with `scrollIntoView({ behavior: 'smooth', inline: 'center' })` on the Correction.
- A take that crashes loses every frame (the recorder writes on `stop()`): wrap the take in try/catch that screenshots and logs open dialogs.

## Timing (2026-10-11, Get Set Up v5 → v6)

- **An audio HOLE makes the voice run ahead.** `adelay` only shifts timestamps, so each card's MP4 carried a gap instead of silence (0.28 s per card, 2.3 s before a 2 s pause). Players and decoders that close gaps play the voice early, and the drift grows card by card: Dave heard the phone part "slightly ahead". build-video now writes real silence (`aresample=async=1:first_pts=0`) and fails the build on any hole; `check-sync.mjs` checks again. The tell: `ffprobe -select_streams a -show_entries packet=pts_time` shows a jump; a whole-video transcription loses a sentence or its times shift.
- **Exactly on the word still reads as late.** The screen reacts a few frames after a press, so a press at the start of its word looks behind the voice. A finger tap (`events[].at`) presses `TAP_EARLY` (0.2 s) before its word. Laptop clicks (the real cursor, no `at`) keep the word time.
- **A tap event's `frame` is 3 frames BEFORE the screen first reacts** (the press), not the reaction. Find reactions with a frame-difference trace: `ffmpeg -i f%05d.jpg -vf "scale=108:235,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=diff.txt" -f null -`, then the first frame over ~0.8 in each window. A page with its own animation (the landing page's testimonial) gives false hits: check those by a frame strip.
- **Time the voice, not the take:** `card.pause: [{ before: word, nth, seconds }]` puts silence in the voice before a word (a pause before the first word = a later start, e.g. the 2 s between parts); `card.tail: seconds` holds the screen after the voice; `events[].plus: seconds` times an action no word names ("Go" 0.7 s after "A I"); `footage.rings[].until` ends a callout at a word. Every time after a pause moves with it (`tOut`), subtitles included.
- **Measure, don't eyeball.** Transcribe a SECTION of the finished video (whole-video Whisper drifts over a minute), or just run `check-sync.mjs`, which transcribes each card's own segment.
- Whisper spells TenthGear "10thyear", "tentgear", "10th gear": never put an event on that word. Sync on a neighbour ("go", "and", "ai").

## Laptop-viewing format (`"format": "focus"`)

- 960 x 540 cards → 1920 x 1080 video. The screen alone, 440 px tall, centred (`screenOf`); laptop frames are the FULL browser window (`"laptop": { "w": 1280, "h": 818 }`, a 1280 x 818 pt Chrome window), phone frames are `sb.phone`.
- No title, body or step number. The narration is the subtitle: `captionsOf()` splits it into sentences and writes it for the eye ("tenthgear dot A I" → "tenthgear.ai"); a card's `caption` overrides. Each sentence shows from its first spoken word to the next (two-word match on the Whisper times: one word like "The" also matches inside the sentence before). Cover and end page carry no subtitles (the band would cover the Questions box).
- The PDF slides show the whole caption under each screen; build-slides writes one see-through caption layer per sentence for the video.
- The canvas draws the same layout: the screen plus the caption, drawn from the blue voice note, which is the one place to edit words. The harvest reads no title or body in this format.
- A card can mix screens: `"screen": "laptop"` on laptop cards, phone otherwise.

## Push-in zoom (⛔ Dave 2026-12-15, laptop format)

- `footage.zoom: [{ at: [x, y] | box: [x, y, w, h], scale, from: word, fromNth, until: word, untilNth, plus, stay }]`, in screen points, on a card with `footage.events`. The camera pushes in as `from` is spoken (0.7 s move) and pulls out on `until` (+ `plus` seconds), or just before the card ends.
- **Carrying a framing across cards:** each card is its own segment, so the card BEFORE ends with `{ at, scale, from: <its last word>, stay: true }`, the next card opens with the same `at` and `scale` and no `from`, and the last one drops `stay`. A card whose action happens on its first word needs this: a push-in that starts with the card arrives after the click.
- Two zooms on one card glide from one framing to the next. A subject near an edge is framed off-centre (the view never leaves the screen); that is intended.
- Rings and finger taps are drawn on the screen before the camera moves, so they travel with it. `footage.arrow` and `footage.pops` sit on the card and are refused on a zoomed card.
- Sharpness: the 1080p video shows the laptop at about 1.08 px per point, so a retina take (2 px per point) stays true up to about 1.85x. Frames stored at the video's size (every take before 12/15, Get Set Up included) are enlarged instead: fine at 1.8 in stills, softer than a fresh take.
- Give the whole page a beat wide before pushing back in: a pull-out followed by a push-in under a second later reads as a bounce. Check the times in the build's stills.
- Proven on a scratch copy of Get Set Up (Log In, star, folder cards); cards without `zoom` build byte-identical.

## Capturing outside the app (Simulator, desktop browser)

**iPhone (Simulator, iPhone 17 Pro, iOS 26):**
- `xcrun simctl status_bar <udid> override --time "9:41" --batteryState charged --batteryLevel 100`; record with `xcrun simctl io <udid> recordVideo --codec h264 --force take.mp4` (run in the background, stop with SIGINT; that is safe for simctl). Taps: computer-use clicks on the Simulator window.
- **Record a part as ONE take, from where a real user starts** (the home screen). Set the state first: Safari left on a blank tab (⋯ → New Tab, then Home), any TenthGear icon from an earlier take deleted (long-press → Delete Bookmark), and the share sheet COLLAPSED so View More shows (open it once on any page and tap View Less).
- **Type by tapping the on-screen keys.** Typing from the Mac keyboard drops letters and hides the iOS keyboard: turn off I/O → Keyboard → Connect Hardware Keyboard, then click each key.
- The recording is variable frame rate and starts about a second late: convert once to 30 fps frames (`ffmpeg -vf fps=30,scale=432:940 … f%05d.jpg`) and pull stills BY FRAME NUMBER from those frames, never by time.
- iOS 26 Safari: ⋯ → Share → View More → Add to Home Screen → Add ("Open as Web App" on by default). A one-time "slide to type" tip can cover the Add screen on a fresh simulator: cut it with `footage.from`.

**Laptop (Chrome, Mac and PC alike):**
- A fresh profile, sized and placed: `open -na "Google Chrome" --args --user-data-dir=<scratch>/chrome-clean --no-first-run --no-default-browser-check --disable-sync --window-position=224,100 --window-size=1280,820 about:blank`.
- Drive it with CGEvent through JXA (glide, click, type) and record with `screencapture -v -k -V <secs> -R x,y,w,h` (`-k` draws click rings). **Never stop screencapture with SIGINT: it discards the file.** Always a fixed `-V`.
- Bookmarks: a fresh profile files a star under "Other Bookmarks": show picking Bookmarks Bar. Chrome's Install button does not exist on PC Firefox: the bookmark is the step common to Mac and PC.

## Tap style (⛔ Dave 2026-10-11)

- Phone taps in footage: a yellow fingertip lands 0.5 s early, presses in on the tap, fades, and a thin yellow ring spreads from it (`layers/tap/`, rendered by build-slides, overlaid per `events[].at`). No box on the button: a box plus a circle "feels strange".
- A dark rim keeps it visible on yellow buttons (the TenthGear icon).
- Comparing styles: render them over the same real clip and put them side by side on one page; Dave picked from loops, not descriptions.

## Narration

- The Mac's built-in voices (`say`) were rejected as robotic. Only compact voices are installed.
- The style instruction (tested on `gpt-4o-mini-tts`; now passed as `gpt-audio-1.5`'s system prompt) is weak. Asking for "unhurried" made it slow; asking for "brisk" barely changed it. Pace is set by `speed` in the build, with pitch kept.
- Each card is a separate request, so tone can drift a little between cards.
- `gpt-audio-1.5` (10/1 test): about one in four takes mumbled a card's FIRST words ("Part one" heard as "AUT1") while its own transcript read clean, so narrate's word check can't see it. `check-audio.mjs` on the finished video does; delete that card's manifest entry to re-take.
- A garbled line shows up in `check-audio.mjs`. Reword it rather than retrying: "say the service" came out as "and Cs"; "name the service out loud" was clean.
- The transcriber writes "10th Gear" and "40,000". Those are not faults.

## The service checklist

The checklist opens only when the note reads as scheduled maintenance. "Scheduled maintenance, 40,000 miles" always does. The hyphen and "40k mile" forms were fixed in app PR #2212 (merged 2026-09-29); until a republish carries it, avoid them in a recording.

## Storyboard canvas

- Images must be uploaded assets referenced by their `/_blob/<id>` url. No data URIs, no file names.
- The first artboard must be `Main.dc.html`. Here it is the cover.
- The publish root must sit under the session's working directory or scratchpad. The project folder is outside both when the session starts in `app/`, so copy `storyboard/project/` into the scratchpad to publish.
- The open editor rewrites `canvas.json` seconds after a publish. Read it back and pass it to `storyboard-canvas.mjs --live` before publishing again.
- A plain `read` of the artifact url clears a save conflict; a `read` with `path` does not.
- Write apostrophes as real characters in artboard markup, never as `&#39;`.
- If the canvas spins or goes blank, open a canvas you have not touched. If that fails too, it is the service: publish the cards as a plain HTML page and carry on.
- `storyboard-harvest.mjs` was proven against the generator's own markup and simulated edits. The editor may reshape markup when Dave retypes text. Anything it cannot read is listed under "check by hand": open that artboard and read it.
- Notes Dave adds himself are instructions. The harvest prints them; it never merges them.
- Dave also leaves COMMENTS on the canvas ("swap in the logo here"). They arrive as comment notifications; read them with the ArtifactComments tool, make the change, reply and resolve.
- A revision adds cards, so board file names shift (`S11-pencil` becomes `S16-pencil`). Publish the renamed files and send the old names as `null`, or the old boards stay as stray frames. Do this ONLY before Dave has edited: once he has, never regenerate from `storyboard.json` without harvesting first.
- Boards Dave DESIGNS himself (the cover, an end page) are kept verbatim: the harvest copies them into `<project>/storyboard/boards/` and records `cover.board` / `end.board`; build-slides renders that markup (canvas asset urls swapped for local files via `artifact.json` assets, the logo as `logo-white`), and the canvas generator sends it back unchanged. Register an end page once in storyboard.json as `"end": { "canvasFile": "<its .dc.html>", "voiceNote": "<its blue note id>" }`; it then gets narration, a video card and the audio check like any card.
- Dave also hand-styles STEP boards (a bold body, a text width). The generator does not carry those, so a full regenerate wipes them: on a revision, patch his live boards (swap the `/_blob/` frame and the callout markup) and publish only those files plus the index. Diff each against the live copy before publishing.
- An arrow on the canvas is ONE grab box (`sb-arrow`, `data-tip` = the tip inside it) holding an SVG, label included: the editor selects any HTML text inside a callout instead of the callout, so a text label in a div drags alone and the arrow never moves (verified 2026-10-19). The label's width there is an estimate; slides and video measure it.
- The harvest reads only card words, callouts and blue notes. An orange clip note he edits is NOT read back: diff the live index's `fx-` notes before republishing.
- The logo: `/Users/davidsonders/ro-bot/shared/brand-assets/exports/png/horizontal-white-2400w.png` (white, for the black cards). Upload it as a canvas asset; the SVG export loses its fill on upload.

## Capturing a photo flow

- The camera button on the RO page is `button[aria-label="Add a photo to the notes"]`; its file input is the next sibling. `setInputFiles` on it opens the routing review (`photo-routing-review`, `photo-routing-story-notes`).
- The "Add to story notes" sheet is `role=dialog` named "Add photo to story notes"; wait on the `/photos/<id>/interpret` response, never a sleep. A reading over one note (about 5,000 characters) is refused whole with a Crop photo offer (since 2026-10-02); it is never read in parts.
- **Since #2311 (2026-10-06) one photo → Story notes opens the CROP SCREEN first** (box round the whole photo): a capture script taps **Read selection** (`[data-testid=photo-crop-screen]` → button "Read selection") before "Reading your photo…". Untouched box = whole-photo read. Every photo offers three choices since #2312/#2313 (a fill-in "Procedure I followed" / "What I found", or on a scan screen "Codes I found" / "Cleared & retested", then "Reference only").
- A full procedure note is taller than the phone screen, so Update Story sits below the fold: scroll to it inside the clip (`document.body.scrollTop` in small steps) before the tap, or the tap jumps the page and the finger marker lands off-screen.
- The RO page scrolls inside `<body>`: park a target with `document.body.scrollTop += box.y - <wanted y>`.
- **When the capture shows the app doing less than the script says, stop and raise it as a product question** (memory `feedback_capture_gap_is_product_question`). The first TSB capture summarised the bulletin; that was a product gap, not a wording problem.

## Secrets

- No password or key is written into this folder. `vt.password()` reads `VT_PASSWORD`, then `DEMO_SEED_PASSWORD`, then the demo seeder's own default.
- The OpenAI key is read from the app's environment by running from the app folder with `-r dotenv/config`. Error text is scrubbed of anything shaped like a key before it is printed.
- Bash commands that name a `.env` file are blocked. Let the script read it.

## Revision knobs (Story Writer v9 to v12, Dave 2026-11-09)

- Dave gives video edits by timestamp ("around 1:00"). Map a time to its card by adding up the per-card lengths `build-video.mjs` prints, then use the word times in `narration/words.json` to place an effect on a word.
- `"stepNumbers": false` drops the numbered circle beside each headline.
- `arrow.size`: 0.6 makes a small arrow for a small target, such as the WARRANTY label.
- `footage.arrow.after: word` shows a clip's arrow from that word on. `until` still ends it.
- `footage.pops: [{ text, word, at }]` pops a yellow word label onto the clip at that word, then floats it gently until the card ends.
- `calloutsFrom: word` on a still card keeps its ring, arrow and tap off screen until that word, so an intro line plays over a clean screen. The PDF still shows them.
- Dropping a part: filter its steps out, subtract one from every later `part`, and drop it from `parts`. Back up `storyboard.json` as `storyboard.vN.json` first.
- A harvest line saying a footage card's arrow was "removed" can be a false positive: the canvas never drew it. Grep the local `storyboard/project/` copy for `sb-arrow` before accepting it.

## Command shapes

```
S=~/.claude/skills/video-training/scripts
P=/Users/davidsonders/ro-bot/training-videos/<slug>

node ~/.claude/skills/video-training/props/render-paper.mjs $P 418207
node $S/storyboard-canvas.mjs $P [--live <canvas.json>]
node $S/storyboard-harvest.mjs $P <pulled folder> [--write]
node $S/build-slides.mjs $P
(cd /Users/davidsonders/ro-bot/app && NODE_OPTIONS='-r dotenv/config' node $S/narrate.mjs $P)
node $S/build-video.mjs $P
(cd /Users/davidsonders/ro-bot/app && NODE_OPTIONS='-r dotenv/config' node $S/check-audio.mjs $P)
(cd /Users/davidsonders/ro-bot/app && NODE_OPTIONS='-r dotenv/config' node $S/check-sync.mjs $P)
node $S/close-ros.mjs $P tyler@demo.test demo-dealership
```

The mode change, the capture and the restore belong in ONE chain, so a failed capture still restores the store:

```
cd /Users/davidsonders/ro-bot/app
NODE_OPTIONS='-r dotenv/config' npm run --silent manage-org -- set-mode <id> single_player; \
node $P/capture-stills.mjs $P; \
NODE_OPTIONS='-r dotenv/config' npm run --silent manage-org -- set-mode <id> multi_player; \
NODE_OPTIONS='-r dotenv/config' npm run --silent manage-org -- info <id> | grep -i "workflow mode"
```
