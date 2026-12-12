# Accessibility audit (Sat 2026-12-12, 01:00 to 02:00)

Auditor: accessibility agent. No product code was edited. Everything raw is in `tasks/_probe/a11y/out/`.

## How it was tested
- axe-core 4.14.1 (tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22a, wcag22aa, best-practice`) in Google Chrome 158, headless with `--enable-gpu` (the 3D map, tiles and markers render), driven by puppeteer-core. Each screen loads in a fresh, empty browser profile. `prefers-reduced-motion` is set to `no-preference` to match the demo laptop, except in the motion test.
- Each screen was also checked beyond axe: the Chrome accessibility tree (names, roles, states, headings, landmarks), a Tab walk from the top of the page, pixel-diff focus detection (each stop is screenshotted focused and blurred), "focus hidden under another element" (elementFromPoint), target sizes (a native label counts as part of its input's target), contrast measured from real screen pixels for text over the map, pictures and gradients, and reflow at 320 px and at 200 % zoom. Targeted tests covered dialogs, the scrubber and dials, live regions over 20 s of playback, reduced motion, Arabic and Chinese `lang`/`dir`, and speech-button state. Speech was stubbed, so nothing was spoken aloud and each utterance was recorded instead.
- The live reading screen ran once (whistle, finished in 8 s, no console errors). Re-runs use the server's saved replay instead (`--skip-live`). The card was switched to Arabic (already cached on disk) and Chinese (one translation call, now cached).
- The app changed while I was auditing (the "Sources" chip became "How it works", the overview gained a "type your own trip" form, the reading screen gained a conclusion block). The results below come from the second full run at about 01:50, plus the live read from the first run.
- Note: on a first visit, `#/` shows the story screen. The audit marks the intro as seen so that `#/` shows the overview, as a returning visitor sees it. `/#/story` was audited on its own.

## Summary: axe-core violations by screen and impact
Cells give rules (elements). "Review" is axe's "needs review" contrast count: text on pseudo-elements, gradients or pictures that axe cannot decide. Text over the map, pictures and gradients was measured separately (see "what works well").

| Screen | URL | Viewport | Critical | Serious | Moderate | Minor | Rule | Review |
|---|---|---|---|---|---|---|---|---|
| Story | `/#/story` | 1440x900 | 0 | 0 | 0 | 0 | | 8 |
| Overview | `/#/` | 1440x900 | 0 | 1 (8) | 0 | 0 | label-content-name-mismatch | 85 |
| Sources | `/#/sources` | 1440x900 | 0 | 0 | 0 | 0 | | 0 |
| Anywhere dialog, entry screen | `/#/?anywhere` | 1440x900 | 0 | 0 | 0 | 0 | | 0 |
| Comfort settings dialog | `/#/` + button | 1440x900 | 0 | 0 | 0 | 0 | | 0 |
| Stage whistle t=0 | `/#/trip/whistle/play?t=0` | 1440x900 | 0 | 0 | 0 | 0 | | 12 |
| Stage whistle, ending card | `?t=44`, then Space | 1440x900 | 0 | 0 | 0 | 0 | | 10 |
| Stage whistle, "Before you leave" open | `?t=21` + button | 1440x900 | 0 | 0 | 0 | 0 | | 0 |
| Plan whistle | `/#/trip/whistle/plan` | 1440x900 | 0 | 0 | 0 | 0 | | 0 |
| Card whistle | `/#/trip/whistle/card` | 1440x900 | 0 | 0 | 0 | 0 | | 6 |
| Card whistle in Arabic | card + العربية | 1440x900 | 0 | 0 | 0 | 0 | | |
| Stage ferry t=0 | `/#/trip/ferry/play?t=0` | 1440x900 | 0 | 0 | 0 | 0 | | 12 |
| Stage ferry, ending card | ending, then Space | 1440x900 | 0 | 0 | 0 | 0 | | 6 |
| Plan ferry | `/#/trip/ferry/plan` | 1440x900 | 0 | 0 | 0 | 0 | | 0 |
| Card ferry | `/#/trip/ferry/card` | 1440x900 | 0 | 0 | 0 | 0 | | 6 |
| Stage airport t=0 | `/#/trip/airport/play?t=0` | 1440x900 | 0 | 0 | 0 | 0 | | 12 |
| Stage airport, ending card | ending, then Space | 1440x900 | 0 | 0 | 0 | 0 | | 7 |
| Plan airport | `/#/trip/airport/plan` | 1440x900 | 0 | 0 | 0 | 0 | | 0 |
| Card airport | `/#/trip/airport/card` | 1440x900 | 0 | 0 | 0 | 0 | | 6 |
| Reading whistle, live | `/#/trip/whistle` | 1440x900 | 0 | 0 | 0 | 0 | | 2 |
| Reading whistle, replay | `/#/trip/whistle` | 1440x900 | 0 | 0 | 0 | 0 | | |
| Largest text + high contrast: overview | `/?comfort=text-xl,contrast-high#/` | 1440x900 | 0 | 1 (1) | 0 | 0 | label-content-name-mismatch | 71 |
| Largest text + high contrast: stage | `…#/trip/whistle/play?t=21` | 1440x900 | 0 | 0 | 0 | 0 | | 7 |
| Largest text + high contrast: card | `…#/trip/whistle/card` | 1440x900 | 0 | 0 | 0 | 0 | | 6 |
| Phone: overview | `/#/` | 390x844 | 0 | 1 (8) | 0 | 0 | label-content-name-mismatch | 16 |
| Phone: stage | `/#/trip/whistle/play?t=21` | 390x844 | 0 | 0 | 0 | 0 | | 9 |
| Phone: card | `/#/trip/whistle/card` | 390x844 | 0 | 0 | 0 | 0 | | 4 |
| **Total (27 runs)** | | | **0** | **3 rules (17)** | **0** | **0** | one rule, one component | |

Findings by severity: **0 blockers, 6 should fix, 8 polish.** All three axe violations are finding 1.

---

## Findings by owner file

### city.js / city.css

**1. The map's trip pins have an accessible name that does not contain their visible text.** *Should fix* (axe: serious, `label-content-name-mismatch`, WCAG 2.5.3)
- Where: `/#/`, also at Largest text and at 390 px: `a.city-person` × 8, for example `a[title="Lumen Field"]`. Snippet: `<a class="city-person is-hero shell-mark" href="#/trip/whistle" tabindex="-1" title="Lumen Field" aria-label="Lumen Field. Can Dad and I stay until the final whistle?. 246 m · No one">`. The visible text reads "Lumen Field" plus "246 m · No one", but the aria-label puts the title between them. The label also contains "?." twice.
- Who it hurts: someone using voice control says what they see ("click Lumen Field 246 meters"), and the command does not match. It is also the only rule that keeps axe from reporting 0 on every screen.
- Fix (city.js, around line 351): remove the `aria-label` and add the title as visually hidden text after the visible parts, so the name starts with the visible text:
  `person.removeAttribute('aria-label'); person.append(node('span', 'sr-only', '. ' + trip.title));`
  Remove the same `aria-label` set in `tripChoice()` (line 41), or make it `[trip.place.label, trip.gap?.n && trip.gap.n + ' · No one', trip.title].filter(Boolean).join(', ')` so that it begins with the exact visible text. The pins keep `tabindex="-1"` (good: the cards below repeat them for keyboard users).

### reading.js / reading.css

**2. On the reading screen the h2 conclusion comes before the page's h1.** *Should fix* (WCAG 1.3.1)
- Where: `/#/trip/whistle` after the read. DOM order: `div.reading-conclusion > h2.reading-headline` ("What the pages tell us" or the headline) sits inside `.reading-scene`, which comes before `.reading-panel h1` ("Can Dad and I stay until the final whistle?").
- Who it hurts: a screen-reader user who jumps by headings meets the answer before the question, and "first heading" is not the page title.
- Fix: put `<section class="reading-panel card">` first in the template (reading.js, `mount`), followed by `.reading-scene` and `.reading-watch`, and place them with CSS grid areas (reading.css) so that the visual layout does not change. This also fixes finding 3.

**3. Tab order does not follow the visual order on the reading screen.** *Should fix* (WCAG 2.4.3)
- Where: `/#/trip/whistle`. After the top bar, Tab goes to the map credit (`summary.maplibregl-ctrl-attrib-button`, bottom right), then "Keep watching until we leave" and "Check now" (`section.reading-watch`, the bottom of the right column, half below the fold at 900 px), and only then to "Trip details" and the page list in the left column, where people start reading.
- Who it hurts: a keyboard user's first stops are bottom-right controls they have not read yet, and a screen-magnifier user is pulled away from the left panel.
- Fix: the same DOM reorder as finding 2. In the DOM: panel (person, page list, findings, "Play the trip"), then the conclusion and map, then "watch".

**4. Status glyphs are read aloud.** *Polish*
- Where: `/#/trip/whistle`: `li.reading-row > details > summary`. Accessible names are "≠ Clash King Street Station …", "⚠ Alert Sound Transit alerts …" and "✓ Older copy caught" (reading.js lines 251, 339, 345, 352, 356). There is also `reading.css:173 .reading-steps span[data-state=done]::before { content: "✓" }`.
- Who it hurts: screen-reader users hear "not equal to Clash" and "warning sign Alert".
- Fix: put each glyph in its own `<span aria-hidden="true">`, for example `flag.replaceChildren(el('span', {'aria-hidden': 'true'}, '≠ '), 'Clash')`. In CSS use alternative text: `content: "✓" / "";`.

### stage.js / stage.css

**5. The stage map's only name is "Map", and its real label is ignored.** *Should fix* (WCAG 1.1.1, 4.1.2)
- Where: every stage (`/#/trip/<id>/play`). The canvas `div.maplibregl-canvas-container > canvas.maplibregl-canvas` is a Tab stop exposed as `region "Map"`. The intended label `aria-label="Lumen Field to the Sounder train"` sits on `div.st-map`, a div with no role, so browsers drop it (axe "needs review": `aria-prohibited-attr` on `.st-map`, 390 px stage). The overview and reading maps are also just "Map".
- Who it hurts: a screen-reader user who tabs onto the map hears "Map, region" with no idea of what it shows, or that the same content exists as text.
- Fix (stage.js after `createMap`, around line 704): `map.getCanvas().setAttribute('aria-label', 'Map of the trip: ' + data.summary + '. The same plan is under "Read this as text".');` and `map.getCanvas().setAttribute('aria-describedby', <id of ol.st-stretches>)` (give the `ol` an id). Remove `aria-label` from `.st-map`, or add `role="region"` to it. A shared option in `map.js createMap({label})` would fix all three maps.

**6. During playback the scrubber's value text changes about 1.5 times a second.** *Should fix* (WCAG 4.1.3; screen-reader flooding)
- Where: `/#/trip/whistle/play?t=0`, `input.st-scrub`. Over 20 s of playback, `aria-valuetext` changed 34 times ("1 min after the final whistle", "2 min …", …). Space plays even while the scrubber has focus (stage.js line 666), and then a screen reader speaks every change. For comparison, the stage's own live region spoke only twice in those 20 s ("Your escort stops at the exit.", "No one is responsible for the next 246 meters."). Well judged.
- Who it hurts: a screen-reader user who presses Space on the timeline hears a stream of minutes and misses the scene announcements.
- Fix (stage.js `draw()`, line 578): while `playing`, update `aria-valuetext` only when the leg changes (or every 5 minutes), and always on `pause()` and `seek()`. For example: `if (!playing || w.legId !== lastLeg) scrub.setAttribute('aria-valuetext', primary + ' ' + secondary)`.

**7. The "More" button's name is vague out of context.** *Polish* (WCAG 2.4.6)
- Where: `article.card.st-panel > button.chip.st-read-more` (evidence panel at Largest text, and the ending card: `/#/trip/whistle/play` at the end shows a "More" button under "Play again"). Its name is "More" or "Back to top".
- Who it hurts: screen-reader users listing buttons hear "More" with no subject. Older users wonder "more what?".
- Fix (stage.js `fitPanel`, line 233): `more.setAttribute('aria-label', label === 'More' ? 'Show more of this stretch' : 'Back to the top of this stretch')`, or make the visible text say it ("Show more").

**8. Landmarks are duplicated and nested.** *Polish*
- Where: every stage. `aside.st-outcome` ("Trip outcome", complementary) contains `#st-result` with `role="region"`, also named "Trip outcome". `article.st-panel` ("Current stretch") contains `#st-evidence` with `role="region"` "Current stretch". The landmark list shows 9 entries, two pairs of them twins.
- Who it hurts: screen-reader users navigating by landmark meet each panel twice.
- Fix (stage.js `fitPanel`, line 230): use `body.setAttribute('role', 'group')` (it still needs a name because it can take focus), or drop the role and the label from the outer `aside`/`article`.

**9. Check-mark glyphs in CSS become part of names.** *Polish*
- Where: `stage.css:41 .st-follow[aria-pressed="true"]::before { content: "✓"; }` makes the button's name "✓ Follow". Also `stage.css:99 .st-badge.st-own::before` and `stage.css:452 .st-yours b::before` ("✓ 45 min Your departure").
- Who it hurts: screen-reader users hear "check mark Follow, toggle button, pressed": the state is said twice.
- Fix: `content: "✓" / "";` (takeaway.css:130 already does this), same for `anywhere.css:67`.

**10. On the ending card, the focused map canvas's outline is hidden behind the card.** *Polish* (WCAG 2.4.11)
- Where: `/#/trip/whistle/play`, at the end. On the Tab stop `canvas.maplibregl-canvas`, the centre is covered by `div.st-picture.avatar > img` and no focus change was visible (pixel diff 0).
- Who it hurts: a keyboard user loses track of focus for one stop.
- Fix (stage.css): `.st-finished .maplibregl-canvas:focus-visible { outline-offset: -6px !important; }`, or set `tabindex="-1"` on the canvas while `.st-finished` is shown.

**11. The playhead line runs through the "No one" rail label.** *Polish* (low vision)
- Where: `/?comfort=text-xl,contrast-high#/trip/whistle/play?t=21`, `span.st-group > b` "No one". The darkest pixel under the text is 1:1 where the needle crosses it; the 10th percentile is still 9.9:1. Same issue as QA item 4.
- Fix: give the needle a gap behind labels (`.st-group b { position: relative; z-index: 2; }` above `.st-needle`, or clip the needle at the label row).

**12. Tab order puts the evidence panel last.** *Polish*
- Where: every stage. Order: Play, More guesses, scrubber, dials, map, map credit, Follow, Before you leave, Read this as text, Back to the reading, then the quote in the left panel. Starting with Play is defensible, but the left panel is what a sighted user reads first.
- Fix (optional): put `article.st-panel` before `section.st-rail` in the DOM, or leave as is and add a short `aria-describedby` hint on Play ("Press Space to play. The current stretch is described after the timeline.").

### takeaway.* / textplan.* / a11y.js

**13. The speech buttons do not show that they are speaking.** *Should fix* (WCAG 4.1.2)
- Where: `/#/trip/whistle/card` "Read it to me" and "Read the script", `/#/trip/whistle/plan` "Listen to the plan". Before, during and after speech: no `aria-pressed`, and the name stays the same. While speaking, a floating group "Read aloud" (`div.comfort-player`) appears with "Pause" and "Stop reading aloud", and focus jumps to "Pause". Escape stops and returns focus to the button (good).
- Who it hurts: a screen-reader or low-vision user on the trigger button cannot tell that reading has started or how to stop it there. Moving focus to a corner of the screen surprises magnifier users.
- Fix (a11y.js `speak()` + takeaway.js/textplan.js): create these buttons with `aria-pressed="false"`. Pass the trigger to `speak(text, lang, feedback, trigger)`. On start, set `trigger.setAttribute('aria-pressed', 'true')` and change the visible text to "Stop reading". In `hideStop()`, reset it to `false` and the original text. Make a click while pressed call `stopSpeech()`. Then keep focus on the trigger instead of moving it to "Pause" (delete the `pauseButton.focus` block at a11y.js line 171), since the trigger is now the stop control.

**14. Generic button names in the comfort dialog.** *Polish*
- Where: `dialog.comfort`: "Close", "Reset", "Done". In context this is fine, but "Reset" does not say what it resets, and "Close" and "Done" do the same thing.
- Fix: `aria-label="Reset all comfort settings"` on `.comfort-reset`. Optionally drop one of Close/Done.

### main.js / shell.css / index.html, map.js, anywhere.*, base.css
No findings. One note for map.js: the MapLibre credit button "Toggle attribution" is the first Tab stop inside the page on the overview, reading and stage screens, because MapLibre controls live inside the map container. This is acceptable. Moving the map container later in the DOM (see finding 3) also moves it later in the order.

---

## What already works well (verified in this audit)
- **axe-core 4.14.1 reports 0 critical, 0 moderate and 0 minor violations on all 27 runs, and 0 violations of any kind on 24 of the 27.** The 27 runs cover 21 screens and states at 1440 x 900, the card in Arabic, three screens at Largest text with high contrast, and three at 390 x 844. The only rule left (serious) is on the 8 decorative map pins of the overview (finding 1).
- **Every screen has exactly one h1**, plus banner, navigation and main landmarks. Heading levels never skip a level.
- **Every control measured at least 44 x 44 CSS px** at 1440 x 900, at 390 x 844 and at Largest text, on all audited screens. Radio buttons and switches count their full label.
- **Visible focus everywhere:** a Tab walk through all 24 audited screens and dialogs showed a visible focus change on every stop except one (the map canvas behind the ending card). No focus was hidden under the top bar or panels, and there were **no keyboard traps** (the map canvas lets Tab pass on to the next control).
- **All 7 dialogs tested pass:** Comfort settings, Lift alerts, Anywhere, Trip details (reading), Before you leave, More guesses, and More guesses at Largest text. Focus moves into the dialog, Tab never reaches anything behind it, Escape closes it, and focus returns to the button that opened it.
- **The timeline and dials work from the keyboard:** on the scrubber, Left/Right move 1 minute, Shift moves 5, Home/End and Page Up work, and the value text reads "21 min after the final whistle". The detour dial moves in steps with value text "12 min". The lift switch toggles `aria-checked`, the pace buttons use `aria-pressed`, and each change updates the polite verdict live region.
- **Live regions are calm:** 2 announcements in 20 s of stage playback (scene changes only), one announcement for the ending card, and one per page on the reading screen.
- **Reflow:** no horizontal scrolling at 320 px wide or at 200 % zoom (640 CSS px) on the plan and card (whistle, ferry, airport), the overview and the stage.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, the app switches to calm motion with 0 running animations on the story, overview and stage, and playback still works (0 to 10 minutes in 3.5 s).
- **Languages:** in Arabic, the card and the phone script get `lang="ar" dir="rtl"` (computed direction right-to-left), and each language button carries its own `lang`. In Chinese they get `lang="zh-Hans" dir="ltr"`. axe reports 0 violations on the Arabic card.
- **Contrast over the map and pictures:** 32 text elements that sit directly on the map, a picture or a gradient were measured from real screen pixels. The lowest 10th-percentile contrast was 8.5:1 (requirement 4.5:1).
- **Images:** every `<img>` has alt text. Portraits and scene pictures use `alt=""` inside `aria-hidden` boxes, and their content is also in the text. No image is missing alt.
- **The map has a text equivalent one Tab away:** "Read this as text" on every stage, the page list on the reading screen, and the trip cards on the overview (the map pins are taken out of the Tab order).

## Re-running the audit
```
cd tasks/_probe/a11y
PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH node run.mjs --skip-live
```
- It takes about 12 minutes and prints the summary table and the list of beyond-axe checks. `--skip-live` reads the reading screen from the server's saved replay, with no Tavily or Claude calls. Without it, one live read runs.
- Other flags: `--skip-lang` (no card language switch; Arabic and Chinese are cached now, so it costs nothing), `--only=overview,card` (subset), `--no-extra` (axe only, about 4 minutes).
- Output goes to `out/axe/<screen>.json` (raw axe), `out/checks/<screen>.json` (tree, Tab walk, targets, contrast samples), `out/results.json` (everything, including the targeted tests), `out/focus/*.png` (three focus rings per screen) and `out/shots/*.png` (each screen, reflow and language shots).
- `results.json` keeps screens that a partial run skipped and marks them `fromEarlierRun`. The live-read entry has an auditor note: the first script version flagged a false keyboard trap there, which the replay run disproved.
