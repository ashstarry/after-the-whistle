# Task: case-r2-encore (second round on one trip: tighter, clearer, consistent)
Read `tasks/_common.md`, then `tasks/case-encore.md` and your earlier notes `tasks/notes/case-encore.md`.

You may write: `app/data/cases/encore/case.json`, `app/data/cases/encore/build.py`, `tasks/notes/case-r2-encore.md`. Nothing else.

The first version passes the checker. The lead compared all eight trips side by side and played them. Each trip must be as easy to follow as the first one (`app/data/cases/whistle/case.json`: 5 legs, 2 dials, 7 sources). Tighten yours:

1. Legs: at most 8 on any path through the trip (fewer is better). Merge neighbouring legs that have the same owner and no change of story. Each remaining leg must earn its place: a change of who is responsible, or a moment the traveller must act.
2. Dials: at most 5, and mark the 2 or 3 that carry the story with `"main": true` (the traveller's pace, the number nobody publishes, the switch that makes a lift or service fail). Fold minor guessed durations into fixed minutes and list each one in a new top-level array `"assumptions": [{"what": "...", "minutes": n, "why": "..."}]` so nothing is hidden. Put main dials first.
3. Sources: at most 9 in `sources`: the pages the story quotes, the pair that disagrees, the alert, the timetable. Move the rest unchanged to a new top-level array `"more_sources"` (same shape; shown in the sources list, not read live). Every quote plate and finding must still resolve to an entry in `sources`.
4. Check the story lands: the title question; one unowned stretch that is the headline (others may exist but the first `findings` tile is about the main one); the clash stated in one sentence a stranger understands; the outcome flips when a main dial moves within realistic values; the miss verdict gives the real fallback.
5. Wording pass on every on-screen string: plain, warm, short, said to the traveller; no agency jargon; names of places as locals say them; times as "11:30 am". Scene titles under 9 words, scene text 2 or 3 sentences. `summary` under 8 words. `persona.line` under 9 words.
6. Rename the grandmother: another trip already has a Rosa. She is Ruth; the granddaughter stays Mia. `persona.who`: "Grandma Ruth and me". Closing line: "Everyone deserves to hear the final horn."
7. Run `app/.venv/bin/python tools/check_case.py app/data/cases/encore` until it passes, and confirm these with a few lines of Python in your notes: number of legs per path, dials, sources, default outcome, and the dial values at which the outcome flips.

Done means: the checker exits 0 and the limits above hold.
