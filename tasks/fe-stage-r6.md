# Task: fe-stage-r6 (final QA fixes)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (with addenda), your latest notes, and the final QA report `tasks/notes/qa-final.md` (section B, findings 201-217; screenshots in `tasks/_probe/qa3/`). The demo is in a few hours: fix exactly what is listed, change as little as possible, no restyling, nothing visual may regress at 1440x900.

Already done by the lead, do not undo or duplicate: `app/web/art.css` (loaded last) sets where the faces are in each picture (`object-position` per picture) for the stage panel, ending card and card header; the eight `gap.jpg` pictures were re-cropped to wide 2.8:1 strips around the travelers. Do not set `object-position` for scene pictures anywhere else; if an older rule of yours fights art.css, delete your rule.

Your latest notes: `tasks/notes/fe-stage-r5.md`. You own: stage.js / stage.css; notes in `tasks/notes/fe-stage-r6.md`. Write nothing else.

1. (203) The panel picture must never be a thin strip and must not come and go between scenes. Give `.st-art` one fixed height per viewport: about 150 px at 1440x900 and 120 px at 1280x720 (for example `clamp(120px, 17dvh, 160px)`), on every scene of every trip. When the panel's text then does not fit, the text area scrolls behind the existing fade and More button; the picture never shrinks. Only when the viewport is so short or the text so large that less than 120 px is left (Largest text, all comfort settings on) hide the picture completely.
2. (204) Ending card: hide `.st-finale` completely when it would be under 110 px tall (comfort all on); otherwise unchanged.
3. (209) When the ending card appears, move keyboard focus to its heading (tabindex -1, no visible outline on the heading) so "Get the card" is the next Tab stop. Do not steal focus when the user is dragging the timeline.
4. (210) Opening More guesses (or Before you leave) during playback pauses; closing it resumes if it was playing.
5. (211) The 3.5 s gap beat must fire on the stretch the trip's top-level `gap` advertises: the unowned leg whose length matches `gap.n`, else the longest unowned leg, never a short transfer. Check clinic (259 m walk, not the 41 m transfer) and that whistle (246 m) is unchanged.
6. (212) At 1280x720 with all comfort settings on: Follow chip must not cover the traveler pill, the curb legend must not be cut, "Get the card" on the ending must stay visible.
7. (215) Stage fact tiles: same face and unit spacing as the reading screen's tiles ("54 m", "4 min", no mono digits, one normal space). (121 leftover) the one timer still in mono: body face with tabular figures.
8. (107 leftover) airport garage still draws as 3D rings: draw it like the other buildings or flat.
9. On the success ending card add one quiet text link under the two buttons: "The last word" to `#/closing?trip=<id>`. It must not push the buttons off the card at 1280x720.

Done means: every item answered in notes (fixed / not fixed and why); `node --test app/web/engine.test.js` green (Node 22 on PATH).
