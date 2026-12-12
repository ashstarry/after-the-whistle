# Task: art-style-flat (a style sample: three pictures of the hero trip in one new look)
Read `tasks/_common.md` first (general rules only; this is a picture job). Use your built-in image generation.

You may write: `art/candidates/style/flat/**`, `tasks/notes/art-style-flat.md`.

Why: the product's interface is flat, warm and rounded (cream background, big friendly type, simple colour-coded shapes, a soft beige 3D map). The current pictures are detailed, realistic paintings and feel out of place beside it. We are testing simpler looks. This job is one look.

The look: Flat cut-paper picture-book illustration. Everything is built from simple solid shapes of flat colour, as if cut from coloured paper and layered: no outlines, no gradients, no realistic shading, at most one flat shadow shape per figure. Faces are reduced to the simplest signs: two small dark dots for eyes, one small curved line for a smile, a simple nose shape, flat hair shapes; hands are simple rounded mitten shapes. Backgrounds are three to five large calm shapes (sky, ground, one landmark), with generous empty areas. A very fine paper grain over the whole picture.
Palette (use these, plus natural skin tones, and little else): cream #fff7e8, peach #ffe6c4, sand #f7e9d0, bay blue-green #a9d8de, cocoa brown #3a2a22, leaf green #2f8f5b, sky blue #2f74d0, plum #7b5cc9, sun yellow #ffc233, persimmon orange-red #e2562f. Mood: warm, kind, hopeful, dignified. The pictures must read at a glance from the back of a room.

Characters (same two people in every picture): Dad, about 70, grey moustache, navy knit hat with one bright green stripe, olive green jacket, sitting in a manual wheelchair (two large wheels, two small casters, push handles) with a plaid blanket on his knees; his grown daughter, about 40, auburn hair in a loose bun, rust-red coat. He looks capable and delighted, never pitiable.

Make three pictures:
1. `portrait.png`, 1024 x 1024: Dad's head and shoulders only, facing us, big smile, on a plain peach background. It is shown as a small round avatar about 60 px wide, so: one face, very large simple shapes, hat stripe visible, nothing else.
2. `hero.png`, 1536 x 1024: the two of them at a wheelchair platform high in a big open-air football stadium in late afternoon, the field far below as one green shape, the crowd as simple dots or bands of colour, her hand on his shoulder, both beaming. The right-hand third stays calm and nearly empty.
3. `arrive.png`, 1536 x 1024: dusk on a railway platform beside a waiting commuter train with open doors and warm light inside (no markings); the daughter pushes Dad's wheelchair toward the door, a station worker in a plain blue vest walks beside them; Dad is laughing. Simple and joyful.

Hard rules: no text, letters, numbers, signs with writing, logos or brand marks anywhere; invented people only; the wheelchair drawn correctly even when simplified; no extra limbs; nobody in distress.
Look at each result at full size. If it came out realistic, detailed, glossy or 3D-rendered, it failed the brief: regenerate with stronger simplification. Make a second candidate for any picture you are not happy with (`hero_b.png` etc.) and keep the better one under the plain name.
Build `art/candidates/style/flat/_sheet.png` with `app/.venv/bin/python` and Pillow: the three pictures side by side at 512 px high, plus the portrait cropped to a circle at 64 px and at 120 px on a cream (#fff7e8) background, so the small size can be judged.
Done means: three pictures and the sheet exist; notes say in two lines how well the look held.
