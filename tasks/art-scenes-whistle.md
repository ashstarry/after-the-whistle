# Task: art-scenes-whistle (three scene pictures for one trip)
Read `tasks/_common.md` first (general rules only; this is a picture job). Use your built-in image generation.

You may write: `art/candidates/scenes/whistle/**`, `tasks/notes/art-scenes-whistle.md`.

Read `art/briefs/whistle.md` (three scenes: hero, gap, arrive) and `app/data/cases/whistle/case.json` (persona, places) for this trip.
Character reference: `art/candidates/portraits/whistle_b.png` is the approved portrait of the traveller. The same person, with the same face, hair, hat and clothes, must appear in all three scenes (attach the portrait as a reference image when generating). Companions named in the brief or the persona keep one look across the three scenes too.
Style reference: `art/candidates/look-b/b02_gap.png` and `art/candidates/look-b/b01_hero.png`: warm hand-painted gouache picture-book illustration, golden light after rain, soft brush texture, kind and hopeful, never gloomy. Keep compositions simpler than those references: one clear subject, calm surroundings, large shapes, a quiet area on one side so interface text can sit beside the picture.
Hard rules: no text, letters, numbers, signs with writing, logos or brand marks anywhere (blank signs and blank clock faces only); invented people only; mobility aids drawn correctly (a wheelchair has two large wheels and two small casters; a walker has four legs; forearm crutches have cuffs; a white cane is long and thin; a guide dog wears a harness with a handle); hands and faces well formed; nobody in distress.
Sizes: landscape 1536 x 1024 for all three.

Make 2 candidates per scene: `art/candidates/scenes/whistle/hero_a.png`, `hero_b.png`, `gap_a.png`, `gap_b.png`, `arrive_a.png`, `arrive_b.png`. Build `art/candidates/scenes/whistle/_sheet.png` with `app/.venv/bin/python` and Pillow (all six at 512 px wide, labelled). Look at each picture at full size yourself: redo any with text, a malformed hand, face or mobility aid, a person who does not match the portrait, or clutter. In notes, rank the candidates per scene with one line of reasons and list what you redid.
The daughter's reference is the woman in art/candidates/portraits/whistle-duo_b.png.
Done means: six pictures and the sheet exist and your notes name your pick for each scene.
