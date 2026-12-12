# Task: fe-stage-r8 (one safety net for demo day)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (with addenda), `tasks/notes/fe-stage-r7.md`, and how `app/web/reading.js` keeps a finished read in the tab (the saved read it restores on a second visit; the `done` event has `changed: [source ids]`, each page result has `finding`). You own stage.js / stage.css and takeaway.js / takeaway.css for this task; notes in `tasks/notes/fe-stage-r8.md`. Write nothing else. Smallest possible change; nothing else on the approved screens may move.

Why: the trips' plans are written from the pages as they were on Dec 11. The reading screen re-reads the pages live. If a page changed since (for example Sound Transit fixes Elevator 1 an hour before the demo), the reading screen says so, but the stage and the card would still show the old plan with no warning.

1. Stage: when this tab holds a LIVE (not archived) read of this trip whose `changed` list is not empty, show one calm notice at the top of the verdict panel (right panel), above the verdict: a small "Changed today" tag and one sentence per changed page, at most two, built from that page's title and new finding, e.g. "Sound Transit alerts: no elevator alert at King Street Station now." Then one line: "The plan below was made on <date of the saved reading>." and a link "See what changed" back to the reading screen. With no live read in the tab, or nothing changed, show nothing (today's normal case: nothing changes on screen).
2. Card page: the same notice, once, above the two phones (same wording, same link).
3. It must be announced once politely (role="status"), fit at 1280x720 without pushing the verdict off screen (the notice may clamp to two lines), and respect Largest text.
4. Make it testable without a real change: `?changed=<source id>` in the hash query of the stage and card routes (for example `#/trip/whistle/play?changed=st-alerts`) shows the notice for that source using the finding text "this page changed since the plan was made" when no live read exists. Say so in notes.

Done means: notes say what you built and how to see it; `node --test app/web/engine.test.js` green (Node 22 on PATH).

## Also: fixes from the check of your last round (`tasks/notes/qa-round7.md`, 301-304, 306)
5. (301) "Play again" after a what-if must not leave the presenter stuck on the miss: Play again first restores the value the what-if replaced, then replays. (The what-if is a look at the other ending, not a new setting. A value the person set by dragging the dial themself stays.)
6. (302) The sentence must not say a publisher "doesn't publish that number" when the case's own sources give a published figure for that dial (Dim Sum with the streetcar on: the streetcar runs every 18 to 25 minutes on Sundays). Use "<Publisher> doesn't publish that number." only when the dial belongs to one of the case's `unknowns` (or the data otherwise marks it unpublished); for any other guessed dial say only "That is if <guess> takes <value>." with no second sentence.
7. (303) At Largest text on 1280x720 the new sentence must not be covered by the pinned button rows: when space is short, drop the sentence before anything else (the button still says it).
8. (304) The what-if miss card says what it assumes, in the same small style: "If <guess> takes <worst value>." above the fallback text. Fix the announcement: "Misses the last train by 5 min." (one sentence).
9. (306) Clinic sentence: "from the Terrace stop", if the wording comes from your code; if it comes from the dial label in the case data, leave it and say so.
