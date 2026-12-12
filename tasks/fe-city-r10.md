# Task: fe-city-r10 (one layout fix on the reading screen)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `tasks/notes/fe-city-r9.md`. You own reading.js / reading.css; notes in `tasks/notes/fe-city-r10.md`. Write nothing else; nothing else may change.

Seen by the lead at 1280x720 on `#/trip/ferry` after a finished read: the right column is headline (2 lines) + the two Disagree cards (statement of 3-4 lines, a 2-line quote, "word for word on wsdot.wa.gov", publisher and time on 2 lines) + map + watch bar. The cards are now so tall that the map is squeezed to a strip about 30 px high (only the map credit shows). On `#/trip/whistle` at the same size the map still has about 170 px.

Rule: on the reading screen the map never gets less than 200 px of height at 1280x720 and 260 px at 1440x900, on every trip, with the watch bar fully visible and no page scroll. The Disagree cards give up height in this order until the map has its minimum: (1) publisher and read time on one line, with the check line ("✓ word for word on …") joined to it where it fits; (2) the quote clamps to one line; (3) the statement uses the smaller of its two sizes and clamps to three lines; (4) the quote is hidden (the check line stays). Use container or height queries, or measure once after the read and on resize; no flicker while the read is running.
Check ferry (longest texts), whistle, market, airport at 1280x720 and 1440x900, and at Largest text make sure nothing overlaps (there the page may scroll).

Done means: notes say what you did; `node --test app/web/engine.test.js` green (Node 22 on PATH).
