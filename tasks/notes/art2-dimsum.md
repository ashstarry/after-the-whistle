# Dim sum · flat illustration candidates

## Character sheet

Grandpa, 78, East Asian, warm tan skin, round clean-shaven face, white eyebrows and white hair at the ears, plain navy flat cap with a short bill, persimmon-red padded vest over a cream collared shirt, cocoa trousers, brown shoes, one curved-handle wooden cane in his right hand.  
Grandson, 8, East Asian, warm tan skin, short tousled black hair, sun-yellow hooded jacket, blue jeans, navy sneakers with cream soles.  
Granddaughter, 11, taller than her brother, East Asian, warm tan skin, straight black bangs and a high black ponytail, deep teal hooded coat, dark blue jeans, yellow boots.

## Picks

- `portrait.png` centers Grandpa’s navy flat cap and white side tufts on peach, with room for the round map crop.
- `hero.png` shows the boy pointing up King Street while his sister holds Grandpa’s free hand under the station canopy.
- `gap.png` puts the three on a small yellow curb panel so the pavement rising past Hing Hay Park dominates the view.
- `arrive.png` leaves the guide off frame so the boy can peer into the Freeman Hotel room while his sister catches Grandpa’s smile.

## Review

I used built-in image generation with both flat samples for every pass. I center-cropped the revised portrait to 1024 × 1024 and built `_sheet.png` with the app’s Python and Pillow. I inspected the pictures at full size and at 420 px high, checked the 64 and 120 px circles, and checked the arrival with 15% removed from both top and bottom. The cap, smiles, doorway and cane handle remain visible. All five picks are in `art/candidates/v2/dimsum/`. The lead owns installation. No outstanding art work or alternate files.

Run from the project root to verify the PNGs, then view `art/candidates/v2/dimsum/_sheet.png` at actual size.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image
root = Path('art/candidates/v2/dimsum')
sizes = dict(portrait=(1024,1024), _sheet=(2502,452))
sizes.update(dict.fromkeys(('hero','gap','arrive'),(1536,1024)))
for name, size in sizes.items():
    with Image.open(root / (name + '.png')) as im:
        assert im.format == 'PNG' and im.size == size, name
        im.verify()
    print(name, size, 'OK')
PY
```

<details>
<summary>Prompt set</summary>

The first two inputs were `art/candidates/style/flat/hero.png` and `art/candidates/style/flat/portrait.png`. The first pass used the matching `app/web/art/dimsum/` JPEG for input three. Subsequent passes used the preceding illustration. The shared prompt below includes the three character lines above in place of the bracketed marker.

```text
Use case: style-transfer. Redraw image 3 as a new single full-bleed picture in the exact flat cut-paper language of images 1 and 2. Those first two images are style guides ONLY. Discard their cast, beanie, mustache, wheelchair and setting. Image 3 supplies the fictional identities and moment ONLY. Eliminate its painterly rendering and detail entirely.
Cast continuity for the book (show only those specified in this frame):
[Character sheet]
Use big solid shapes of colored paper, gently rounded edges, no outlines, no gradients, no 3D, no realistic lighting, no brushstrokes, no shadows except at most one flat shape per figure. Very fine uniform paper grain. Faces as simple as the samples: two dark cocoa dots, a little solid rounded triangle nose, a single curved smile, optional round cheek marks. Mitten hands. Dignified and warm, natural age differences. Just three to five large calm background shapes in scenes. Cream #fff7e8, peach #ffe6c4, sand #f7e9d0, bay #a9d8de, cocoa #3a2a22, leaf #2f8f5b, sky blue #2f74d0, plum #7b5cc9, yellow #ffc233, persimmon #e2562f and the cast colors. No lettering, numbers, symbols, signs, logos, watermarks, borders, extra limbs or duplicate people.
```

Each first pass appended its scene paragraph. For the second pass I replaced the last two sentences of the first paragraph with “Image 3 is your edit target. Match its exact style, colors, identities and story. Recompose it as described below.” and appended the change after each scene paragraph.

**portrait.png**

```text
Square 1024 x 1024. ONLY Grandpa, one front-facing smiling head and shoulders. No children, hands, cane, or scenery in frame. Plain solid light peach #ffe6c4 background to all four edges. Center his whole head including ears and cap inside an imaginary centered circle of diameter 80% of the image, with ample peach margin above the cap and on both sides. Head about 68% of image width. No visible circle. Shoulders extend through bottom edge. Bold silhouette for a tiny avatar. His distinctive low asymmetrical navy flat cap and white side tufts, two little white brows, red vest and joyful clean-shaven smile must read at 60px.
REQUIRED CHANGE to image 3: zoom out by 22 percent with much more negative space. Top 16 percent of canvas is completely empty peach above the hat. Make the cap about 60 percent of the canvas width. Show more shoulders. Do not add any detail. Deliver a square avatar.
```

**hero.png**

```text
Landscape 1536 x 1024. All three full-length, large, closely grouped at center, faces in middle third, outer thirds airy. Hopeful start at King Street exit of International District/Chinatown Station. As in image 3, boy on viewer left points up toward the left with one outstretched mitten index finger, other hand in pocket. Grandpa in center leans in smiling toward the same spot. His right hand on viewer left grips the crook of his one brown cane which goes straight down to touch pavement beside his shoe. His free left hand holds the smiling girl's hand on viewer right. Plain navy peaked flat cap, white brows, no facial hair. Reduce place to an open peach sky with a yellow disk sun on left, one low stepped brick silhouette, a simple cropped bay-blue glass station canopy on right, pale sand paving with two flat cream puddle glints after rain. No clutter.
REQUIRED CHANGE to image 3: the little girl's arm on our left must clearly reach diagonally out from her teal sleeve to meet and clasp Grandpa's free hand. Show both of their touching hands against the light ground. Keep her other hand tucked in her pocket. Zoom out a little so the three are framed closer to the center of the page with more space all around. Keep the boy pointing and the brown cane firmly planted.
```

**gap.png**

```text
Landscape 1536 x 1024. Very wide shot from behind. Three small full-body figures together, Grandpa just one fifth canvas height, pause at a lowered curb beside shop windows in lower right-center. Boy left, girl middle, Grandpa right glancing back toward them with gentle encouragement, his single brown crook cane planted to his right. A moment of uncertainty at the distance still to climb. Make the main subject the long UNBROKEN, gently rising south sidewalk of S King Street, a single broad cream diagonal shape tapering from foreground to high right horizon beside a bay blue street. No steps on their path. Across the street at left a simple Hing Hay Park pavilion icon, upturned green roof on red posts on a red brick square below a few pale Maynard steps. On far right just one block of shop windows. Large quiet peach sky. Extreme graphic simplification, no street detail, no window clutter, no pattern, no cars, no crowds.
REQUIRED CHANGE to image 3: extreme long shot, move the trio WAY further away from camera. HALVE the size of ALL the people, their shoes at 68 percent down, top of Grandpa's cap at 48 percent down. Put them at a little yellow tactile paving panel at a lowered curb. Leave a very large expanse of empty paving in the foreground. Make the sidewalk climb look long and steep. Keep the same simple pavilion, stairs, street, blank shop windows, empty sky.
```

**arrive.png**

```text
Landscape 1536 x 1024. The joyous ending inside the East Kong Yick Building. Only the three family members, guide already off-frame. Medium view with all three heads close together across the MIDDLE THIRD of the frame, plenty of quiet warm peach wall on the sides. Keep the entire top and bottom 15 percent clear of important content, especially leave a generous empty gap above Grandpa's cap. On left a narrow open wooden doorway reveals the preserved Freeman Hotel single room, reduced to a small bed with flat bay-blue blanket and one sunny yellow four-pane window. The boy in yellow leans forward to peek in, his taller sister in teal turns her delighted smile up to Grandpa who leans in grinning back at her, his right hand resting easily on one curved brown cane handle clearly visible at waist level. Frame from hips up, cane shaft continues out of frame. Simple rising rhythm of three beaming faces like image 3, shifted to the center. No furniture details, no wall decorations.
REQUIRED CHANGE to image 3: zoom out to show more expanse of plain peach wall on the left and right. Keep the trio close and overlap their shoulders so the three faces cluster right at the center of the page. Boy's nose at 34% of page width, girl's face at 50%, Grandpa's face at 63%. All heads, from cap to chin, between 21 and 66 percent down the canvas. Have Grandpa's cream sleeve on the viewer's LEFT reach down past the girl to the cane handle, just in front of his red vest. Keep the warm connection of their eyes.
```

The final arrival pass used the same edit introduction and character sheet with this instruction in place of the scene paragraph and change.

```text
Landscape 1536 x 1024. Make ONE correction to image 3. Fill in the blank bottom strip by continuing the picture downward, all the way to the very bottom edge, full bleed. Continue the lower parts of their pants and coats, cane shaft and wooden doorway all the way off the bottom of the canvas, as though the frame is cropping them around mid-thigh. Do not show feet. Keep every other part of the illustration exactly as it is in image 3, same scale and placements, same heads and expressions, same generous upper and side margins, same one visible hand on the cane. No empty border at the bottom.
```
</details>
