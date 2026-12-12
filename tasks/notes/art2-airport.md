# Mira’s airport trip

## Character sheet

Mira, 29, is an East Asian woman with warm light tan skin, a chin-length rounded black bob with short straight bangs, and a warm smile.  
She wears a persimmon hooded jacket over a cream sweater, cream headphones around her neck, navy pants and cream sneakers.  
Her charcoal power chair has a padded headrest, a right armrest joystick, a compact motor base and small wheels without push rims. Her one upright suitcase is muted teal with an extended handle.

## Picks in `art/candidates/v2/airport/`

- `portrait.png` keeps the black bob and cream headphones visible in both circle sizes. I resized the square output to 1024 × 1024 with Lanczos.
- `hero.png` centers Mira in her returned power chair at the aircraft door, facing the warm terminal. Her checked bag is still downstairs.
- `gap.png` leaves the teal case standing beside Mira while her right hand rests on the joystick. Pools of light lead toward the distant station.
- `arrive.png` keeps both smiles and the clerk’s hand on the handle inside the middle 70% of the image height. The window lights the wet sidewalk without showing an unverified entrance.

I used built-in image generation with both approved flat samples on every pass. I reviewed the images at full size and on `_sheet.png` at 420 px high, checked the 64 and 120 px circles, and inspected the 15% top and bottom crop of the arrival. All candidates are ready for lead review. No installation or other owner changes requested.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image
folder = Path('art/candidates/v2/airport')
sizes = dict(portrait=(1024, 1024), hero=(1536, 1024), gap=(1536, 1024), arrive=(1536, 1024), _sheet=(2550, 460))
assert {p.stem for p in folder.glob('*.png')} == set(sizes)
for name, size in sizes.items():
    with Image.open(folder / (name + '.png')) as im:
        assert im.format == 'PNG' and im.size == size
        im.verify()
    print(name, size, 'OK')
PY
```

<details>
<summary>Built-in image generation prompts for the selected images</summary>

The portrait used the two style samples and the existing airport portrait. The scene drafts used both samples, the new portrait and the corresponding existing scene. Refinements used both samples, the new portrait and the preceding draft. The final garage and hotel refinements also used the selected jet bridge image.

**Portrait prompt**

```text
Use case: style-transfer, a single flat cut-paper picture-book illustration. Redraw the LAST input in the style of the FIRST TWO inputs. Images 1 and 2 are the mandatory style samples ONLY. Do not copy the elderly man, companion, clothing or manual chair from the samples. The last image is ONLY for character identity and story, discard its painted style completely.
Character sheet, for continuity across pictures, only draw what this shot includes:
Mira, 29, is an East Asian woman with warm light tan skin, a chin-length rounded black bob with short straight bangs, and a warm smile.
She wears a persimmon hooded jacket over a cream sweater, cream headphones around her neck, navy pants and cream sneakers.
Her charcoal power chair has a padded headrest, a right armrest joystick, a compact motor base and small wheels without push rims. Her one upright suitcase is muted teal with an extended handle.
Match the samples' simple geometry exactly. Large rounded silhouettes cut from matte flat colored paper, a whisper of fine paper grain everywhere. Tiny round dark dot eyes, simple soft triangular nose, one curved cocoa line smile, optional round cheek, black hair as a single cut shape. Rounded mitten hands. No outlines, no gradients, highlights, shine, realistic shading, painted detail, hair strands, folds, 3D, or cast effects. At most one flat shadow per figure. Capable, dignified adults. Invented people only. No text, lettering, numbers, writing, logos, brand marks, watermarks, border, or extra limbs.
SQUARE 1024 x 1024. One map avatar. Only Mira's head and shoulders front-facing, smiling straight at the viewer on a perfectly plain peach #ffe6c4 background. Center her face in the square. Leave a generous 15% clear peach margin above her hair and either side. Entire bob including bangs and chin must fit within an invisible centered circle of diameter 80% of the image width. Broad, very simple graphic shapes that read at 60 pixels. Just a glimpse of the cream headphone cups and persimmon #e2562f shoulders below the chin at the bottom. No visible chair, luggage, scenery or other objects. No visible circle.
```

**Initial scene prompts**

Use the portrait prompt through “extra limbs.” Then append the shared scene instructions and the relevant scene paragraph.

```text
Image 3 is Mira's final flat model, match her bob, bangs, face, headphones and jacket precisely in this scene. LANDSCAPE 1536 x 1024 (3:2). Late evening, warm and light. Keep the backdrop extremely simple, three to five big flat shapes, large calm empty areas, no clutter. Cream #fff7e8, peach #ffe6c4, sand #f7e9d0, bay #a9d8de, cocoa #3a2a22, leaf #2f8f5b, sky #2f74d0, plum #7b5cc9, sun #ffc233, persimmon #e2562f and a deep plum-blue night sky. No realistic light effects, just flat colored shapes.

At the aircraft door at Sea-Tac, just reunited with her power chair, Mira looks right along a glass jet bridge toward a warmly lit terminal with a small hopeful smile. Only Mira. NO luggage in this picture, her suitcase is still downstairs. Eye-level medium close-up, from head to lap, wheels below frame. Center her large in the MIDDLE THIRD, face at x=46%, y=36%, three-quarter view facing right. Show the charcoal headrest behind her, her right mitten hand on a distinct little upright joystick on her near armrest, other hand resting on lap. Outer thirds quiet. Curved cream airplane doorway edge on left, a broad band of blue-violet windows with two diagonal supports and a few distant runway dots, warm sand floor converges right toward a small simple yellow terminal opening. Absolute simplicity, no detailed architecture.

Vast empty covered open-sided airport parking garage at night. A WIDE establishing shot. From Skybridge 6 look down the very long level-four asphalt pedestrian walkway toward the distant elevated Link station. The walkway is the hero: ONE huge clear uninterrupted muted blue-violet trapezoid filling the lower half narrowing to the distance at right, with a rhythm of four decreasing flat peach ovals of lamplight along it. Above it a sand ceiling wedge with simple yellow capsule lights. A few parked car silhouettes behind a low barrier on left, an elevated yellow station under one curved roof far away on right. No signs. Near the left end, at x=25% Mira is SMALL, only a quarter of frame height including power chair, shown in side profile facing right, paused and looking thoughtfully ahead. Right hand on the joystick. Clear padded headrest, small solid motorized wheels, tiny front caster, footplate beneath her sneakers. Her one upright teal rolling suitcase stands separately just behind her with handle extended, untouched. No one else. A little uncertain but never sad. Simplify radically.

Joyful arrival outside the Mayflower Park Hotel on Olive Way, Seattle after rain. Warm light from a broad golden hotel window on right spills in flat gold shapes onto a wet blue sidewalk with two simple street lamps on the distant left. Keep ALL doors, entrances, steps and thresholds out of view. Exactly two people, centered together. Mira on left looking up to right, night clerk at right leaning down slightly to smile back. He is an adult Black man with warm medium brown skin, short curly dark hair, clean shaven, navy suit, cream shirt and burgundy tie. His single visible mitten hand takes the extended handle of her one upright muted teal suitcase between them. Mira's right mitten hand rests on her armrest joystick, clear charcoal headrest behind her bob. Delight and eye contact, big curved line smiles, a true welcome. Medium shot from lap up, wheels can be below frame. Compose for a wide strip crop: BOTH heads fully within the MIDDLE third horizontally and central band vertically, tops of heads 22% below top edge, faces at 41% and 60% across, suitcase grip at 61% height, teal case body visible from 70%. No important content in top or bottom 15%. Quiet outer thirds.
```

**Refinements**

The shared prompt below precedes each separate edit. In order, these are the jet bridge, garage, hotel framing and hotel lighting edits.

```text
Use case: style-transfer, a single flat cut-paper picture-book illustration. Refine image 4 in the style of the FIRST TWO inputs. Images 1 and 2 are the mandatory style samples ONLY. Do not copy the elderly man, companion, clothing or manual chair from the samples. Image 4 is the edit target.
Character sheet, for continuity across pictures, only draw what this shot includes:
Mira, 29, is an East Asian woman with warm light tan skin, a chin-length rounded black bob with short straight bangs, and a warm smile.
She wears a persimmon hooded jacket over a cream sweater, cream headphones around her neck, navy pants and cream sneakers.
Her charcoal power chair has a padded headrest, a right armrest joystick, a compact motor base and small wheels without push rims. Her one upright suitcase is muted teal with an extended handle.
Match the samples' simple geometry exactly. Large rounded silhouettes cut from matte flat colored paper, a whisper of fine paper grain everywhere. Tiny round dark dot eyes, simple soft triangular nose, one curved cocoa line smile, optional round cheek, black hair as a single cut shape. Rounded mitten hands. No outlines, no gradients, highlights, shine, realistic shading, painted detail, hair strands, folds, 3D, or cast effects. At most one flat shadow per figure. Capable, dignified adults. Invented people only. No text, lettering, numbers, writing, logos, brand marks, watermarks, border, or extra limbs.
Image 3 is Mira's final flat model, match her bob, bangs, face, headphones and jacket precisely in this scene. LANDSCAPE 1536 x 1024 (3:2). Late evening, warm and light. Keep the backdrop extremely simple, three to five big flat shapes, large calm empty areas, no clutter. Cream #fff7e8, peach #ffe6c4, sand #f7e9d0, bay #a9d8de, cocoa #3a2a22, leaf #2f8f5b, sky #2f74d0, plum #7b5cc9, sun #ffc233, persimmon #e2562f and a deep plum-blue night sky. No realistic light effects, just flat colored shapes.

Reframe image 4 by moving the entire traveler and chair rightwards by a sixth of the canvas so Mira's head is exactly centered horizontally in the frame. Add some breathing room above her bob. Keep the terminal to her right and expand the calm airplane doorway area on her left. Preserve the same flat colors, shapes, dot eyes, the exact same expression and design. No suitcase.

Image 4 is the setting only. REMOVE the entire woman and chair in image 4. REPLACE her with a miniature copy of the woman and her full chair from image 5, the jet bridge picture, without the jet bridge. Her hand must completely cover the black joystick knob as in image 5 with short black vertical stem immediately under her hand. Same 3/4 seated pose, small solid wheels and footrest as image 5. Standing alone at the near left end of the long garage walkway, her one upright teal suitcase with extended handle just behind the chair. Keep this group small, no more than 30% of picture height. Keep all the architecture, simple shapes and pools of light from image 4 identical.

Reframe image 4 by zooming out by 25% so the pair is smaller and more centered. Add generous negative space above both their heads and on the right side. The TOP of the man's hair must be ONE QUARTER down the image from the top edge, the top fifth shows only sky and window. Both smiling faces close together right in the center. Keep grip on teal suitcase visible at center. Preserve the same flat cutout figures, colors, happy expressions and the rest of the scene.

Keep the same picture 4 of Mira and the night clerk sharing a delighted smile outside the hotel. Preserve their scale, exact placement and pose, their faces, the clerk's hand on the teal suitcase and her hand on the joystick. Add warm reflections on the rain-wet blue sidewalk: a few simple flat ripples of yellow paper below the two lamps, plus one big warm golden pool of light spilling from the window over the sidewalk under the pair. No gradients. Match the exact charcoal battery base of her chair in image 5, two small solid wheels and a flat dark footplate extending beneath her sneakers. Keep the heads and hands centered as they are. No steps or entrance.
```

</details>
