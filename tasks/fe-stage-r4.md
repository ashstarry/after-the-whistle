# Task: fe-stage-r4 (fourth round on the playable stage)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (with addenda), your notes `tasks/notes/fe-stage-r3.md`, and the second QA report `tasks/notes/qa-round3.md`: Section A items still open that belong to you, Section B group "stage.js / stage.css", and Section C. Screenshots: `tasks/_probe/qa2/`. Same files as before; notes in `tasks/notes/fe-stage-r4.md`.

Fix every blocker and "should fix" that is yours, polish items if time allows. Known to the lead already:
1. At Largest text (`?comfort=text-xl,contrast-high`, airport, 1440 x 900) the right verdict panel is clipped at the bottom: "Back to the reading" is cut off. No panel may ever clip its last control: shrink, wrap or scroll with a visible affordance.
2. Keep everything that works: the gap beat, the ending card, the miss card, the fixed rail. Do not restyle; fix.

From Section C of the QA report (the judge's first minute), agreed by the lead; see `docs/SPEC.md`, "Addendum: round 4 conventions":
3. `?go=1` starts playback by itself (item 101).
4. Pace: owned legs about 3 trip-minutes per second, the unowned leg about 1 per second.
5. The gap beat holds playback about 3.5 s, with the camera pulled back to show the whole striped stretch end to end, the title large, and the distance counting up along the line ("0 m" to "246 m") as a small label; the side panel does not repeat the title during the beat. Space continues at once. Calm motion: no hold, no camera move.
6. The ending card never cuts off its content at 1440 x 900 or 1280 x 720 (item 102, airport): shrink the picture first.

Done means: every QA item of yours is answered in notes; `node --test app/web/engine.test.js` green.
