# Care screens, round five

Both assigned audit findings are fixed.

- **13. Speech buttons.** “Read it to me”, “Read the script” and “Listen to the plan” start with `aria-pressed="false"`. Each passes its button to `speak` in `a11y.js`. The active button says “Stop reading” and reports pressed, including while paused. Pressing it again stops speech. Keyboard focus stays on the button at startup. The floating player remains available and returns focus to the trigger if focus is inside the player when it closes. `hideStop` restores the original label and unpressed state. I limited the existing check mark in `takeaway.css` to language choices so it adds no glyph or width to the new stop controls.
- **14. Comfort settings.** Reset now has the accessible name “Reset all comfort settings”. I kept the optional Close and Done buttons so people can leave from either end of the dialog without changing the approved layout.

## Verification

Run from the project root with Node 22 on PATH.

```sh
node --version
node --check app/web/a11y.js
node --check app/web/takeaway.js
node --check app/web/textplan.js
node --test app/web/engine.test.js
git diff --check -- app/web/a11y.js app/web/takeaway.js app/web/takeaway.css app/web/textplan.js
```

Node 22.23.5 passed all 18 engine tests. Syntax and whitespace checks passed. I also mounted both screens with the whistle data in an unsaved Node harness using a simulated DOM and speech engine. All three controls passed checks for initial state, focus, second press, Escape, stopping while paused, player Stop, late callbacks, errors and natural completion. Switching readers, automatic speech, unmount and the Reset markup also passed.

## Browser checks for the lead

The local preview server could not bind to loopback (“Operation not permitted”). I could not verify fresh rendering, native speech or screen reader announcements. Use the running preview and reload each route after the edits.

1. At `/#/trip/whistle/card`, Tab to each reader and press Enter. Confirm “Stop reading”, pressed state and visible focus on the same button. Press Enter again, then try Escape and switching directly between readers. Only the active reader should be pressed. Check that the selected language still has a check mark.
2. At `/#/trip/whistle/plan`, start “Listen to the plan”. Check that Pause and Resume preserve the pressed state and player Stop restores focus and the original name. Let the short phone script finish on its own and check the same reset.
3. At 1440 × 900, 1280 × 720 and 390 × 844, check button wrapping and focus with Largest text and High contrast. Open Share and listen on the phone. In Comfort settings confirm the accessible name “Reset all comfort settings” and visible label “Reset”.
