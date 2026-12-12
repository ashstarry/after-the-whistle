# Care screens, round two

I changed only the comfort, takeaway and text plan modules and styles, the standalone care page and these notes. The shell already has `#shell-comfort`. The dot and accessible description work through that hook, so the shell owner has no change to make.

## Choices

- Reset restores standard text and contrast, clears the toggles and follows the system motion preference again. The dot compares the current settings with those defaults. The spacing option adds letter, word and line spacing, left-aligns English and respects Arabic reading direction. The phone dialog scrolls vertically, stacks the size choices and gives switch hints their own line.
- Card actions keep the approved two phones. Narrow layouts have a shortcut to the script. The closing line has a separate portrait with an initial underneath. Send to my phone selects plain text for pasting. It sends nothing. I omitted QR because I could not establish a reliable library-free encoder under 150 lines for the longer multilingual cards.
- Copy, speech and Send use the same card lines. They include selected origin checks, numbered steps with owners and distinct contacts from help, script and before. A missing help number falls back to the script number. Telephone links use case values. Numbers repeated in the step prose stay there. I normalized punctuation and the US country prefix only when comparing contacts.
- The numeric answer object remains `answers:<id>` for the stage and plan. Free answers live separately at `care:note:<id>:<index>`. They never go into URLs, messages or print. The origin choice uses `care:origin:<id>`. All use session storage. Clearing or invalidating a number removes its replay link and saved value. A valid replay link contains only its own dial. Other saved values remain available to the shell stage. The standalone page forwards the trip ID and query to stage-dev.html.
- The language preference uses `care:language` in session storage. The supplied FastAPI server currently has neither a language list nor translated plan headings. The card checks the published API routes to avoid a missing-route request, uses GET /api/languages when available, and otherwise uses English plus the 15 built-in languages. A list of codes, objects with code/lang/id and native/label/name, or a code-to-label map works. A failed card translation restores English. Only a successful translation changes the panels. Official names, numbers, owners, origin checks and dial bindings stay with the original data.
- Optional heading translations can come in `headings`, `planHeadings`, `plan.headings` or `textplan.headings`, keyed by English heading text or title, trip, journey, leg.<id>, departures, alerts, clashes, unknowns, before, origin and sources. Each translated heading carries its own language and direction. Quotes and other plan content stay in English.
- The plan uses the shared engine and a polite, atomic outcome. Long choice labels use radio groups so they wrap. Listen reads the rendered document in order, including the current values, owner, unowned warning, evidence and table. It uses one shared speech queue, follows the current section and provides Pause, Resume and Stop. Escape, a dial edit, navigation and disposal cancel stale speech.
- Map features are grouped by kind with counts. A crossing may span multiple map points. Annotated crossings take precedence over raw coordinate pairs, and duplicate lift IDs do not inflate counts. Stated distances retain case rounding. Where a vehicle ride has track geometry only, the plan calculates approximate horizontal metres using the engine’s local-distance formula. Sketches and missing measurements stay unknown. Zero-clock preview paths are identified separately.

## Print rules reviewed

- Base print rules hide navigation, headers and buttons and remove animation and shadows. Comfort CSS hides the player, notices, dialog and speech highlight. Larger touch padding and reading spacing apply only on screen.
- Default Print selects the card. Print the script selects only the script until afterprint. Both flatten the phone frame, remove pictures, use black text and borders on white, and keep 15 pt body text and 21 pt headings. Steps keep their numbers and owner words. The card keeps the chosen checks, telephone contacts, closing and any translation note. The script hides answer controls, values and replay links and puts a ruled blank under every question.
- The plan uses 14 pt body text and prints dial values in place of controls. Owner words stay visible, tables retain their caption and repeating header row, headings stay with following content, and rows, evidence, result and source blocks avoid splitting. Full URLs print in the final source list. Long translations and origin checks may continue onto another page instead of shrinking or clipping.

## Checks run from the project root

```sh
node --check app/web/a11y.js
node --check app/web/takeaway.js
node --check app/web/textplan.js
sed -n '/^  <script type="module">/,/^  <\/script>/p' app/web/care-dev.html | sed '1d;$d' | node --input-type=module --check
node --test app/web/engine.test.js
git diff --check -- app/web/a11y.js app/web/a11y.css app/web/takeaway.js app/web/takeaway.css app/web/textplan.js app/web/textplan.css app/web/care-dev.html
```

Syntax and whitespace checks passed. All 15 engine tests passed. I also ran a temporary in-memory Node harness with simulated DOM, storage, speech, clipboard, print and language responses. All eight real cases mounted and disposed. All 306 combinations of choices, switches and range minimum/default/maximum matched plan() for verdicts and active stretches. Checks included owner words, gap callouts, mapped features, quotes, tables, invalid edits, pause/resume, late speech events, every origin choice, copy/send parity, script playback, session remount, all dial links, Arabic and English fallback. I also tried a doubled step list with help and origin removed. A font-based line estimate using the bundled Atkinson type suggests the English cards fit Letter with half-inch margins. This is an estimate.

The one allowed loopback attempt failed at bind with “Operation not permitted”. I could not check browser console output, pixel layout, native keyboard or screen-reader behaviour, actual speech, print pagination or live translation in this sandbox. No packages were installed.

## Browser review

On a host with loopback, use the existing app preview on port 4174 or run

```sh
(cd app && .venv/bin/python -B -m uvicorn server.main:app --host 127.0.0.1 --port 4174)
```

Use [standalone review](http://127.0.0.1:4174/care-dev.html) to switch trips, or open [the shell card](http://127.0.0.1:4174/#/trip/airport/card) and [the ferry plan](http://127.0.0.1:4174/#/trip/ferry/plan). At 1440 × 900, 1280 × 720 and 390 × 844, cycle every setting, then combine Largest, High, Easier taps and spacing. Check the dot, keyboard focus, modal scrolling, Reset, the native speech buttons and the full table width. Check the script shortcut at phone width. Use Print Preview for the card, script and plan separately. Try an Arabic translation and a failed translation on an API-backed card.

For a repeatable width check, paste this in the standalone page console in a fresh English session. It uses an isolated frame, changes only its CSS classes and reports overflow. Also inspect wrapping and focus visually.

```js
const frame = document.createElement('iframe')
frame.style.border = '0'
document.body.append(frame)
const failures = []
try {
  for (const [width, height] of [[1440,900],[1280,720],[390,844]]) {
    frame.width = width
    frame.height = height
    for (const id of ['whistle','ferry','market','show','dimsum','clinic','airport','encore']) {
      for (const route of ['card','plan']) {
        const loaded = new Promise(resolve => frame.onload = resolve)
        frame.src = 'care-dev.html?review=' + [width,id,route].join('-') + '#/trip/' + id + '/' + route
        await loaded
        const d = frame.contentDocument
        const root = d.documentElement
        for (let i = 0; i < 100 && !d.querySelector('.take-card, .plan-leg'); i++)
          await new Promise(r => setTimeout(r, 50))
        if (!d.querySelector('.take-card, .plan-leg')) throw Error(id + ' ' + route)
        d.querySelector('#shell-comfort').click()
        const dialog = d.querySelector('.comfort')
        await d.fonts.ready
        for (const mode of ['motion-full','motion-calm','text-lg','text-xl','contrast-high','easier-taps',
          'dyslexia-spacing','map-plain','read-aloud','text-xl contrast-high',
          'text-xl contrast-high motion-calm easier-taps dyslexia-spacing map-plain read-aloud']) {
          root.className = mode
          for (const el of [root,dialog,...d.querySelectorAll('.phone, .screen-body, .plan-leg, table, .plan-control')])
            if (el.scrollWidth > el.clientWidth + 1) failures.push({width,id,route,mode,el:el.className})
        }
      }
    }
  }
} finally { frame.remove() }
console.table(failures)
```

## Case review for the lead

- Whistle keeps the authored “about 250 metres” on the card and 246 m on the plan. With unhurried pace and 14 minutes for the detour, the trip misses by six minutes. The card still describes the intended last train, even on a miss. It is static case copy.
- Encore has no deadline. Check 40 minutes total and 12 on your own at defaults. Set the wait to 16 for the longer outcome. Both numeric questions should survive a replay. Switch off the lift to see the MoPOP route.
- Ferry lists three crossings with no audible signal listed, four via Yesler. The copy rounds 626.3 m to about 625 m and 762 m to about 760 m. Check those roundings with the case owner if exact figures matter. Raw points are not a count of independent signal intersections.
- Airport has seven steps. Security and Prospect are different calls, and the taxi number is in the last step. The last two stretches are previews beyond the airport clock. The bridge-hours conflict has one source flagged as a clash with no paired ID. Review whether the second quotation should also be flagged.
- Clinic has four origin choices. The accessible ride has five checks and is the longest print case. Choosing it leaves the streetcar timing in place. The final 26 m are explicitly beyond the mapped sidewalk.
- Dim sum lists a museum tour as its sole departure. The plan labels it Start time. On the streetcar alternative, the last walk has city ownership even though the travellers walk themselves. Confirm the intended scope of responsibility.
- Market uses Westlake as the origin heading even for driving or taking a bus. The driving checks refer to the Market garage. The garage lift switch changes the timed route, while the card gives the backup in words.
- Show has an extra 192 m if the first lift fails. The Paramount phone instructions include “press 5”. Check the two contacts and the replay link.

At the last file check, airport and ferry still needed their hero images, and show needed both the portrait and hero. Missing images fall back to initials and can produce resource 404s until the files arrive.

No case files were edited.
