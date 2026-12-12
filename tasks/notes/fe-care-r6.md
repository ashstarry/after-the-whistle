# Care screens, round six

All three assigned fixes are in place.

- **206, fixed.** The script buttons and range units use `labels.readScript`, `labels.printScript` and `labels.min`. The second distinct phone link uses top-level `help2`. Its number still comes from the case for dialing. The link adds the number only if the line omits it, including the older airport contact. Copy, Send to my phone, print and read-aloud use the displayed wording. Missing or blank labels fall back individually to English. English-only text, including contact names, origin checks, answer feedback and the active “Stop reading” label, uses `dir="auto"`. Numbers and numeric ranges retain left-to-right order.
- **207, fixed.** The comfort tip closes on the first hash change or at 12 seconds, whichever comes first. Opening settings or dismissing it still closes it immediately. All paths clear the timer, route listener and accessible description. If the close button has focus, focus returns to Comfort settings. I chose session storage so the tip stays gone across reloads in the same tab. If storage is blocked it stays gone for the current document.
- **205, card portion fixed.** “The last word” follows “Read the full plan as text” and links to `#/closing?trip=<id>`. I reused the existing wrapping action row and text link styles. On a phone both links are under Share and listen. The How it works page belongs to the shell owner.
- **202, card portion addressed.** Removed the old header image position from `takeaway.css`. The lead’s `art.css` controls scene crops. The small portrait is unchanged.
- **208, intentionally unchanged.** The session language preference is part of the earlier brief. For the demo, select English again after showing another language if later trips should open in English. Findings 201, 203–204 and 209–217 are outside this assignment.

## Verification

Run from the project root.

```sh
node --version
node --check app/web/a11y.js
node --check app/web/takeaway.js
node --test app/web/engine.test.js
git diff --check -- app/web/a11y.js app/web/takeaway.js app/web/takeaway.css
```

Node 22.23.5 passed all 18 tests. Syntax and whitespace checks passed. An unsaved in-memory harness mounted the actual modules with simulated browser APIs and called the updated server’s `translate_case` with a stubbed translation provider. All 120 trip and language combinations passed, including 105 second help lines. I also checked older Arabic responses, English fallback and switching back, retained answers, copied text, read-aloud and button reset, closing links, the tip’s timer and route change, manual dismissal, focus, reload and blocked storage.

## Demo checks for the lead

The saved translations still lacked the new labels when checked. Refresh the translation cache with the backend update before an offline demo. No live calls or cache writes were made here.

The sandbox denied the local preview server’s loopback bind. I could not verify fresh browser rendering or native speech.

1. In a fresh tab open `/#/story`. Navigate within 12 seconds and check that the tip disappears and stays gone on reload. In another fresh tab let the timer expire.
2. At 1440 × 900 open `/#/trip/whistle/card`, switch to 简体中文 and check both script buttons and the range unit. Start and stop script speech. Check that both links fit beside each other and “The last word” opens the whistle closing page.
3. At 1280 × 720 and 390 × 844 check `/#/trip/ferry/card` in Arabic. Verify the second link has one intact number, the script controls follow reading direction and the links wrap without horizontal scrolling. Check the ferry header crop and repeat with Largest text and High contrast.
