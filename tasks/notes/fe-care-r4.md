# Care screens, round four

I changed `app/web/takeaway.js` and `app/web/textplan.js`. I left the layout, comfort settings, case data, backend and stage untouched.

## Card and phone script

- The picker calls `GET /api/languages` directly and uses the server’s order, native names and directions. English stays first and local. I chose the built-in list for a failed or unusable response and for the static review page. A failed translation keeps both panels in English, selects English, announces the failure and allows another try. Switching languages cancels the previous request.
- I used the flat labels in the backend handoff. Each step looks up its original owner key, with `noOne` as a fallback for kind `none`. The script heading, answer prompts, call button, fictional traveler notes and machine translation notes use their own labels. Missing or blank labels fall back individually to English with English language and direction attributes. Names of the organizations to call, phone numbers, numeric ranges, origin checks and surrounding controls remain as supplied.
- Copied text, Send to my phone, card speech and the two print views use the same labels as the panels. I kept the answer fields mounted while the language changes. The existing script reader still reads the contact, number, opening and questions.

## QA answers

- **123.** A distance already in a stretch title now gets the same rounding allowance as a fact, within three meters. The original ferry title gives 625 meters, so the 626.3-meter map measurement no longer adds “About 626 meters.” The updated ferry case also has a rounded distance fact. The Yesler detour keeps its own distance.
- **124.** Each alert has its label and detail on separate lines in the same list item. Listen to the plan reads them as separate utterances.
- **125.** I filtered short codes, bare numbers and rows of three or more clock times from quotations. For example, “N”, “10:40 2” and the airport row of eight times now give way to the case finding and citation. The finding is ordinary text and appears only once per entry. A useful single time such as “11:22 p.m.”, the second verified passage and the existing long-quote control remain available.
- **A28, 126 and 139.** The ferry and airport owners supplied the content corrections. I checked that the updated ferry plan has no vessel names, that the airport walkway and skybridge have different evidence and that the hotel step cites Mayflower Park. The plan uses the case records directly. No case-specific text substitutions are needed.
- **A39, 101 and Section C.** I checked that the new whistle seat switch and detour value reach the plan’s Play the trip link. Both that link and Play the trip with this answer include `go=1` and preserve the relevant values. The stage reads this flag. Playback pace, the gap hold and the opening reading screen belong to their respective owners. I kept the approved card layout and call button position.
- **Comfort and remaining regressions.** QA reported no open comfort or card layout defects. A5 and 103 concern the stage, A17 and 112 concern reading. I kept the phone disclosure, focus behavior, review URL settings and existing print rules.

## Verification

Run from the project root.

```sh
node --check app/web/a11y.js
node --check app/web/takeaway.js
node --check app/web/textplan.js
node --test app/web/engine.test.js
git diff --check -- app/web/takeaway.js app/web/textplan.js
```

Syntax and whitespace checks passed. The latest engine run passed all 18 tests. I also ran a temporary in-memory Node harness with simulated DOM, storage, speech, clipboard and fetch. It mounted the actual modules and used the real backend language catalog and `translate_case` with a stubbed Claude response. All eight cases, 360 plan combinations and 15 language selections passed. Checks included old ferry and airport data, translated print content, right-to-left panels, numeric and free-text answers, missing labels, failed requests, session restoration, late responses and unmount. The harness was not saved.

The one local server attempt failed at bind with “Operation not permitted.” I reviewed the existing QA images. I could not verify fresh browser rendering, live translation quality, native speech, print pagination or the actual playback transition here.

## Browser checks for the lead

Use the running app preview, or start it from the project root with

```sh
(cd app && .venv/bin/python -B -m uvicorn server.main:app --host 127.0.0.1 --port 4174)
```

1. [Whistle card](http://127.0.0.1:4174/#/trip/whistle/card) at 1440 × 900. Enter 14 and a written answer. Switch between Simplified Chinese, Arabic and English. Check the step owners, prompts, call number, translation notice, copied text, both print previews and speech. Both answers should survive. Play with the answer should start the trip with a 14-minute detour.
2. [Largest text and high contrast](http://127.0.0.1:4174/?comfort=text-xl,contrast-high,motion-calm,map-plain,easy-taps,spacing#/trip/whistle/card) at 1280 × 720 and 390 × 844. Open Share and listen on the phone, then Card language. Check wrapping, keyboard focus and right-to-left text. Block the translation request to check the English fallback. Block only the language catalog and reload to check the built-in picker.
3. [Ferry plan](http://127.0.0.1:4174/#/trip/ferry/plan) and [airport plan](http://127.0.0.1:4174/#/trip/airport/plan). Listen through the ferry alert and check the two walking options. Check the airport hotel citation and single departure time. Change a dial and follow Play the trip to verify autoplay and the updated value.
