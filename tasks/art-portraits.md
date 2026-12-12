# Task: art-portraits (small round portraits that read at a glance)
Read `tasks/_common.md` first (only the general rules apply; this is a picture job).

You may write: `art/candidates/portraits/**`, `tasks/notes/art-portraits.md`. Use your built-in image generation.

Why: the product shows each trip's traveller as a small round picture on a map (48 to 72 px across) and on cards (up to 160 px). The first pictures were whole scenes and looked cluttered at that size. The founder's words: "from far away there is too much inside the circle". These must read in half a second from across a room.

Look (all pictures share it): hand-painted gouache picture-book portrait, the same family as `art/candidates/look-b/b01_hero.png` and `b03_whistle.png` (open them as style references: warm, kind, golden light), but far simpler: head and shoulders only, large face, friendly calm expression, looking slightly toward the viewer, big simple shapes, few details, soft visible brush texture, no outline clutter. Background: one flat warm colour with a faint painted texture, nothing else behind the person. Leave the subject centred with the face inside the middle 60 % so a circle crop never cuts it. Square 1024 x 1024.
Hard rules: no text, letters, numbers, logos or team marks anywhere; invented people only, no likeness of any real person; no hands near the face; nothing violent or sad. Variety of ages and of Seattle's communities across the set. One mobility cue at most, small and at the edge (a wheelchair handle, the top of a walker, a cane handle, a guide dog's head), because the face is the picture.

Subjects (id: who; background colour):
- whistle: a man about 70, grey moustache, navy knit hat with a bright green stripe, big smile; warm cream `#ffe6c4`
- whistle-duo: the same man with his grown daughter (about 40) leaning in beside him, two faces only; cream
- encore: a woman about 75, short silver hair, round glasses, mustard scarf; soft sky blue `#d8e7fb`
- market: a mother about 35, dark curly hair in a bun, raincoat, a toddler's knit hat just visible at the bottom edge; soft green `#d3ecd9`
- ferry: a man about 50, dark glasses, flat cap, his golden guide dog's head beside his shoulder; bay blue `#a9d8de`
- airport: a woman about 25, black bob, bright persimmon jacket, headphones round her neck, the top of a power-chair headrest behind her; soft plum `#e6defa`
- show: a man about 68, bow tie, kind eyes, his wife's shoulder and silver hair partly beside him; warm sand `#f7e9d0`
- dimsum: a grandfather about 78, East Asian, flat cap, padded vest, gentle laugh; soft yellow `#ffeaa6`
- clinic: a woman about 60, Black, short natural grey hair, teal cardigan, calm smile; cream `#fff7e8`
- helper: a transit staff member about 30 in a plain blue vest with no markings, friendly; soft sky blue (used for "staff help" moments)

Make 3 different candidates for each id: `art/candidates/portraits/<id>_a.png`, `_b.png`, `_c.png`.
Then, with `app/.venv/bin/python` and Pillow, build two review sheets: `art/candidates/portraits/_sheet_large.png` (all candidates at 256 px, labelled below each with its file name on a cream strip) and `art/candidates/portraits/_sheet_small.png` (every candidate cropped to a circle with a 4 px white ring at 64 px and at 48 px on a `#f7e9d0` background, labelled). Look at both sheets yourself; redo any picture where at 64 px the face is not instantly readable, where there is clutter, text, a distorted face, or two pictures look like the same person. Note what you redid.

Done means: 30 pictures and the two sheets exist, and your notes rank the candidates per id with one line of reasons.
