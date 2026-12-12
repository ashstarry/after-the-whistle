# Task: fe-care-r3 (third round on comfort settings, card, script, text plan)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (both addenda), your notes `tasks/notes/fe-care-r2.md`, and the QA report `tasks/notes/qa-round2.md`: section "takeaway.* / textplan.*", item 27 (spelling in your strings), and anything in other sections that names your files or the comfort settings (the stage's Largest-text overflow belongs to the stage builder). Screenshots are in `tasks/_probe/qa/`. Same files as before; notes in `tasks/notes/fe-care-r3.md`.

Fix every "should fix" in your section, polish items if time allows. On top of the report:
1. Quotes shown in the text plan and anywhere in your screens must be the short exact quote from the case (`sources[].quote`), never long scraped text with page furniture; if a quote is longer than 240 characters show the first sentence that contains the fact and a "Show the whole quote" control.
2. Phone layout of the card page: the card first, actions collapsed into one "Share and listen" row under it.
3. Time display per SPEC addendum (real clock times when `clock.zeroClock` exists).
4. The reviewer could not set comfort settings in headless Chrome: support `?comfort=text-xl,contrast-high,motion-calm,map-plain,easy-taps,spacing` in the URL (before the #) to apply settings for that page load without storing them, so reviewers can check every combination. Then check your own screens with it by reasoning, and list for the lead exactly which URLs to open.
5. A first-visit hint, once: a small friendly note near "Comfort settings" in the top bar ("Bigger text, calmer motion, read aloud: set it up here"), dismissible, never again after dismissal. If it needs a hook in the shell, expose `comfortHint(el)` and write the request in notes.
6. American spelling in every string you own; owner kind none always "No one".

Done means: every item of your QA section is answered in your notes.
