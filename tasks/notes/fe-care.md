# Comfort settings, card, script and text plan

The three modules and their styles are in `app/web/`. `care-dev.html` runs the two screens with the whistle case, without the shell. The shell already loads all three stylesheets, calls `initComfort()` and opens the dialog. No changes to other owners’ files are needed.

## Choices

- The native dialog applies changes immediately. Both Close and Done keep them. The localStorage key is `comfort`. An absent motion preference follows the system until a person selects Full or Calm. The settings object stays live, and document receives `comfortchange` with a snapshot. Root classes apply as soon as the module evaluates. The shell imports it dynamically, so a flash of default styling is possible on a cold load.
- Read aloud watches the mounted screen for its result and current step, including the stage’s `data-read-result` and `data-read-step`. It skips animated counters, the clock and map decorations. Stop and Escape cancel speech. The card uses one sequence with language changes, including English owner labels. Focusing a phone answer reads its question when Read aloud is on. An explicit Read it to me works independently of that setting.
- Phones grow with their content and scroll with the page. On a narrower screen the language choices open from Card language. Printing the card omits the photo, answers, script and controls. It includes the selected station checks, owners, phone number and closing line. Copy uses the same content and offers selected text if the clipboard is unavailable.
- The API translates the card and script. Owner names, station checks, official names and English controls retain English language tags. Arabic panels use right-to-left layout with isolated phone numbers. The translation line includes the native-review status requested in the build plan. Numbers, owner IDs and dial bindings come from the original case.
- Session storage `answers:<id>` holds a flat object of valid numeric dial answers. Clearing or invalidating an answer removes it. Free text stays in the fields across translations and is discarded when leaving the card. The origin choice lasts for the current card. Explicit route parameters take priority over saved answers, then case defaults. The standalone review page forwards play links to `stage-dev.html` with the query intact.
- The text plan uses Pacific time for source dates, shows the changing verdict in a single polite region, and prints the current dial settings in words. An invalid value suspends the calculated result and departures until corrected.

## Verification from the project root

```sh
node --check app/web/a11y.js
node --check app/web/takeaway.js
node --check app/web/textplan.js
node --test app/web/engine.test.js
```

All passed, including five engine tests. I also ran temporary in-memory Node checks with a simulated DOM, storage, voices, clipboard and translation responses. They used the real case and engine. All 48 whistle settings matched the verdict and departure selection. Checks passed for source quotes, invalid values, saved answers, replay links, copy with station checks, Arabic direction, stale responses, translation failure, settings persistence, focus wrapping and return, speech cancellation, unmount and standalone navigation. All 15 translation codes match `server/translate.py`.

For standalone review on a host that allows loopback, run

```sh
app/.venv/bin/python -B -m http.server 4816 --bind 127.0.0.1 --directory app
```

Open [the card](http://127.0.0.1:4816/web/care-dev.html#/trip/whistle/card) and [the text plan](http://127.0.0.1:4816/web/care-dev.html#/trip/whistle/plan). A static server uses the local case fallback and has no translation service. For the full app, run

```sh
cd app && .venv/bin/uvicorn server.main:app --host 127.0.0.1 --port 4174
```

Open [the shell card](http://127.0.0.1:4174/#/trip/whistle/card), [a missed train](http://127.0.0.1:4174/#/trip/whistle/plan?pace=unhurried&detour=14) or [standalone review with the API](http://127.0.0.1:4174/care-dev.html).

To repeat the 48 comparisons in the browser console on the API-backed standalone page, run

```js
const {mount} = await import('./textplan.js')
const {plan} = await import('./engine.js')
const trip = await (await fetch('/api/cases/whistle')).json()
const box = document.createElement('main')
for (const {id: pace} of trip.dials[0].options) {
  for (let detour = 2; detour <= 25; detour++) {
    const values = {pace, detour}
    const result = plan(trip, values)
    const dispose = mount(box, {params: new URLSearchParams(values)}, trip)
    const text = box.querySelector('.plan-outcome').textContent
    console.assert(['k','n','s'].every(k => text.includes(result.verdict[k])), values)
    const rows = box.querySelectorAll('tbody tr')
    console.assert(rows.length === result.departures.length, values)
    result.departures.forEach((d, i) => console.assert(
      rows[i].classList.contains('plan-yours') === (d.state === 'yours'), values))
    dispose()
  }
}
```

## Browser checks still needed

The single local server attempt failed at bind with “Operation not permitted”. I could not capture screenshots or verify actual browser layout, native keyboard and screen-reader behaviour, audio, print pagination or live Claude translation here.

1. At 1440 × 900 compare the phones with frame 4. At 1280 × 720 and 390 px wide, select Largest, High and Easier taps. Check wrapping, focus outlines, the departure table and the absence of horizontal scrolling. Tab and Shift+Tab through the dialog, use arrow keys in each group and Escape to return to the opener. Reload to check persistence.
2. Toggle Plain map and Calm in the shell and check the stage. Enable Read aloud, change a step, then press Stop. Check that the earlier voice stays stopped. On the card, listen with Read it to me, then focus a question.
3. Pick each station option, copy and preview printing on Letter and A4. Look for one black-on-white page with the selected checks, five steps, owner words and call number. Check longer translations separately. The full text plan prints across pages with source URLs.
4. In a fresh tab the default plan arrives at +35 with 10 minutes to spare. Enter 14 on the script, follow Play the trip again and check the dial. Choose Unhurried in the text plan for a miss by 6. Clear the phone answer to restore defaults. Check table headers, exact quotations, read times and telephone links.
5. With translations available, choose Arabic, then English during another request. Check that notes survive both, that the last choice wins and that English remains visible during loading. With the service unavailable, check the retry message.
