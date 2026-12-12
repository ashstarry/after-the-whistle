# Encore

## Character sheet

- Ruth, 78, has warm golden-tan skin, short side-swept silver hair and round dark cocoa glasses. She wears a mustard-yellow scarf, a navy coat, charcoal trousers and brown shoes.
- Mia, her slightly taller 16-year-old granddaughter, has warm golden-tan skin and a dark brown high ponytail with a red tie. She wears a persimmon scarf, a deep blue hooded coat, cuffed light blue jeans and tan boots.
- Ruth's burgundy four-wheeled rollator has two dark handgrips with loop brakes, a dark seat and four legs, each ending in one small dark wheel.

I used Ruth from the case file and kept the four-wheeled rollator from the original pictures. The avatar shows Ruth alone.

## Picks in `art/candidates/v2/encore/`

- `portrait.png` leaves peach above Ruth’s hair so her full head fits the avatar. Her glasses and scarf read at both 64 and 120 px.
- `hero.png` centers their smiles at the final horn, with the rink, door and both brake loops visible.
- `gap.png` uses one broad, warm path to the distant Monorail ramp. The lamps sit clear of Ruth and all four wheels show.
- `arrive.png` shows them laughing together on the southbound train. Both faces and grips stay visible when the top and bottom 15% are cropped.

I reviewed the images at full size and on `_sheet.png` at 420 px high. I used Pillow for output sizing and sheet assembly. I left the installed art unchanged for the lead’s review. No outstanding artwork requests.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image
d = Path("art/candidates/v2/encore")
for name in ("portrait", "hero", "gap", "arrive", "_sheet"):
    with Image.open(d / (name + ".png")) as im:
        expected = {"portrait": (1024, 1024), "_sheet": (2550, 460)}.get(name, (1536, 1024))
        assert im.format == "PNG" and im.size == expected
        im.verify()
        print(name, expected)
PY
```

<details>
<summary>Built-in image generation prompts and references</summary>

Every prompt used `art/candidates/style/flat/hero.png` and `art/candidates/style/flat/portrait.png` in that order, followed by the matching original JPEG in `app/web/art/encore/`. The arena scene also used the selected portrait. The street and train scenes also used the selected arena image.

Combine this common prompt with the corresponding scene paragraph below. Insert the three character lines above without bullets where indicated.

```text
Use case: style-transfer. Draw a single full-bleed flat cut-paper picture-book illustration. Images 1 and 2 are the approved graphic style only. Copy their economical shape language, warm grain, dot eyes, simple flat nose and single curved cocoa smile. Ignore their characters, hats, facial hair, wheelchair and setting. Image 3 is the original scene to redraw, for identities, clothing and story ONLY. Discard all painted detail.
Character sheet for continuity, show only what is in the requested crop:
[Character sheet]
Simple rounded silhouettes cut from solid colors. One or two flat hair shapes. Very fine paper grain throughout. Zero outlines, gradients, realistic shading, shine or 3D. At most one flat shadow per person. Hands like rounded mittens. Only two arms per person. Capable, dignified, joyful, believable ages. Palette cream #fff7e8, peach #ffe6c4, sand #f7e9d0, bay #a9d8de, cocoa #3a2a22, leaf #2f8f5b, sky #2f74d0, plum #7b5cc9, sun #ffc233, persimmon #e2562f plus skin and their clothes. No text, numerals, letters, team marks, logos, signs or watermark anywhere. Only invented people.
```

**portrait.png**

SQUARE 1024 x 1024. A single front-facing smiling older woman, Ruth alone, head and shoulders on a completely plain pale peach #ffe6c4 field. Show just her whole silver head, signature big round dark glasses, mustard scarf and tops of navy shoulders. No other people, objects, scenery or circle frame. For future tiny circular crop: center face, entire hair and ears fit well inside an invisible centered circle of diameter 80% of canvas. Head width around 64% of canvas, 16% empty space above hair, generous space on both sides. Large clear forms, readable at 60 pixels. Composition is critical: zoom out to a medium bust portrait showing more of the navy shoulders. Ruth's hair MUST begin one sixth of the way down the square, with a wide band of completely empty peach above the silver hair. Hair should be simplified, two solid silver shapes, no strands. Prioritize circular crop safety over face size.

**hero.png**

Horizontal 3:2, 1536 x 1024. Image 4 is the final matching portrait of Ruth. Match her face, hair, glasses and clothing exactly. A medium shot, hips and above, just inside the southeast glass atrium doors of Climate Pledge Arena, Seattle at the final horn of an evening ice hockey game. Two figures clustered in the center, their faces close, tilted toward one another with delighted smiles. Ruth on the left looks up at Mia on the right, Mia leans in, her hands in her pockets. Both Ruth's hands hold the two walker handles with brake loops visible low in frame, lower walker beyond frame. Center their faces at 42% and 58% across the frame. Outer thirds mostly empty. Background only four big flat shapes: a peach upper field, a gently curved plum-blue band of stands with sparse crowd dots, a luminous pale bay rink with a tiny plain red goal and a simple cream board, a glass door edge with a single handle at far left. No field, no sun, no goalposts for football. Very calm, clear, bright and warm. Pull back for a little breathing space. Leave an uninterrupted empty peach band in the top 14% above the highest ponytail and generous open space on both sides. Place the two faces cheek to cheek, right in the middle, their heads tilted fondly toward one another. Show rollator grips and the top crossbar.

**gap.png**

Landscape 3:2, 1536 x 1024. Image 4 is the new design for Ruth and Mia. Copy their appearances only. An extremely wide, quiet view east along Harrison Street from Seattle Storm Way toward Seattle Center on a December evening after rain. The huge empty path ahead is the subject. Small full-length figures (small, one third of the picture height) together in middle distance near the left third, their heads below the horizon, their feet three quarters down the page. From behind in three-quarter rear view walking away toward the upper right, Mia on left with hands in pockets, Ruth on right looking ahead pushing her rollator, both at Ruth's steady pace. Show rollator clearly at an angle so all FOUR small dark wheels separate, two near and two far staggered, two handles to her hands, one little seat. A little uncertain yet hopeful. 
Simplify scene aggressively. Only five broad graphic masses. Warm deep plum-blue evening sky, a single low scalloped band of foliage with tiny cream Space Needle silhouette at left, a wide uninterrupted sand colored paved pedestrian path between two curved wedges of bay blue-green ground sweeping from the entire foreground toward a distant wedge-shaped ramp at right beneath one elevated concrete beam with a tiny cream monorail and yellow windows. A short lit bollard left and two small yellow lamp disks on the far right only reflected in flat shapes across wet paving. A sparse trail of tiny coat-colored dots on the ramp. Huge empty areas. No paving lines, no detailed architecture, no branches, no glows, no gradients, no realistic reflections. Bright, warm, luminous. Big change from the source composition: ZOOM FAR OUT so that the pair is tiny. Place them together as a small group in a VAST plaza. Leave the entire lower quarter of the picture empty wet paving. All lamp posts exclusively near the station on the far RIGHT side. The left half has only the Space Needle above the unbroken foliage. Keep a band of empty sidewalk between their heads and the green bushes. Place the two figures well below the horizon. Show BOTH burgundy handles on the walker and FOUR distinctly visible wheels beneath the seat, each connected to one red leg like the original rollator. Include one simple flat oval ground shadow under their feet. Minimal reflection on wet stone. Small yellow-lit station at the end of the ramp. Flat shape language as minimal as image 1.

**arrive.png**

Landscape 3:2, 1536 x 1024. Image 4 is this pair's approved character design. Match both faces, hair, glasses, ages and clothes exactly. Draw their joyful ride home, inside the southbound Seattle light rail train right after the Westlake transfer. They are SEATED shoulder to shoulder in the very center of a long blue bench, Ruth on left and Mia on right, heads tipped close toward one another, beaming as they relive the best hockey goal. Big joyful curved smiles, dot eyes, cheeks lifted, celebratory energy in the tilt of their heads. Both have their hands tucked in coat pockets. Tucked beside Ruth at her left is her parked burgundy rollator with both dark grips and loop brakes clearly visible at 70% picture height, wheels below crop. 
Make this a generous medium wide shot from lap up. Their faces at 43% and 57% across the image, eye level 42% down the frame. Essential for a horizontal card crop: leave entire top FIFTH empty of heads or hair, large clear band above Mia's ponytail, nothing important in lowest 15%. Keep shoulders and faces close. Quiet sides. Just four crisp, flat graphic background shapes: cream carriage wall, long rounded rectangular plum-blue window with a few sharp-edged horizontal golden bars of warm light and flat teal station pillars slipping by outside, a single blue bench, warm peach trim. No extra faces or figures in reflections. Luminous, very simple, sweet and intimate. Important: center the pair on the exact middle of the canvas independent of walker. Frame so lower 1/2 of the walker including every wheel and lower legs of walker is completely OUTSIDE the bottom edge, as in image 3. Walker is in foreground, parked on the floor, tucked close. Their heads tilt back a little with delight, reliving that goal, and they smile joyfully at each other. Solid simple color shapes everywhere, no blur.
</details>
