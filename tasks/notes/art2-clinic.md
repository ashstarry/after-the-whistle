# Clinic illustrations

## Character sheet

- Rosa, 67, is a Black woman with warm medium-dark brown skin, short natural silver-gray hair in one scalloped shape, pearl studs and a teal cardigan over a cream top.
- June, her older East Asian friend, has light warm skin, a chin-length dark bob with one silver streak, round dark glasses, a mustard turtleneck, blue jeans, brown boots and a persimmon hooded coat outdoors.
- Rosa wears dark navy trousers and brown shoes, with a camel coat across her lap in a cocoa manual wheelchair with two large spoked rear wheels, hand rims, two small front casters, footrests and two push handles.

## Picks in `art/candidates/v2/clinic/`

- `portrait.png` — Rosa’s scalloped silver hair and pearl studs remain visible at 64 px. I downsampled the square original to 1024 px with Lanczos.
- `hero.png` — The front view centers the friends between the waiting streetcar and station elevator and shows both wheels, casters and push handles.
- `gap.png` — A high rear view keeps the friends small against the long sidewalk, with an alley band and paired yellow tactile pads at the unmarked Terry crossing.
- `arrive.png` — June leans in at the desk, her orange coat folded over Rosa’s camel one. Both faces and coats survive a 15% crop at each horizontal edge.

I used built-in image generation with both approved flat samples for each pass. I chose the second versions of all three scenes after reviewing the framing. No alternatives retained. I checked the final art at full size and on `_sheet.png`, including both avatar sizes. The far caster in the rear view and far wheel at the desk are obscured by perspective. No outstanding candidate work. Installation stays with the lead.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops
root = Path("art/candidates/v2/clinic")
sizes = dict(portrait=(1024,1024), hero=(1536,1024), gap=(1536,1024), arrive=(1536,1024), _sheet=(2542,444))
for name, size in sizes.items():
    with Image.open(root / (name + ".png")) as im:
        assert im.format == "PNG" and im.size == size
        im.verify()
        print(name, size)
sheet = Image.open(root / "_sheet.png").convert("RGB")
x = 12
for name in ("portrait", "hero", "gap", "arrive"):
    w = 420 if name == "portrait" else 630
    im = Image.open(root / (name + ".png")).convert("RGB")
    thumb = im.resize((w, 420), Image.Resampling.LANCZOS)
    assert ImageChops.difference(thumb, sheet.crop((x,12,x+w,432))).getbbox() is None
    x += w + 12
for d, y in ((64,106),(120,210)):
    thumb = sheet.crop((2450-d//2,y,2450+d//2,y+d))
    assert thumb.getpixel((0,0)) == (255,247,232) and thumb.getpixel((d//2,d//2)) != (255,247,232)
print("Sheet matches all four picks and includes both avatar crops.")
PY
```

<details>
<summary>Final prompts and reference order</summary>

Every prompt starts with the following shared text and the three character lines above. The first three references were the approved flat hero and portrait, then the matching clinic JPG. The station revision also used its first draft. For the sidewalk and reception revisions I attached the first station draft and the respective scene draft as images 4 and 5.

Use case: illustration-story, style-transfer. Redraw image 3 in the exact flat cut-paper picture-book style of images 1 and 2. Images 1 and 2 are STYLE ONLY, omit their people, setting, hat and clothing. Image 3 gives the fictional characters and moment only. Completely discard its painted technique. Build from very simple rounded silhouettes of solid flat color, no contour outlines, no gradients, no realistic modeling or shading, no gloss, no 3D, just fine even paper grain throughout. Faces like reference 2 with tiny dark dot eyes, one small flat nose and one friendly curved cocoa stroke for a smile, no teeth or facial detail. Simple rounded mitten hands. Dignified capable older adults. No words, letters, numbers, symbols, logos, watermarks or writing anywhere. No extra limbs. Limit colors to cream #fff7e8, peach #ffe6c4, sand #f7e9d0, bay #a9d8de, cocoa #3a2a22, green #2f8f5b, blue #2f74d0, plum #7b5cc9, yellow #ffc233, persimmon #e2562f plus the character colors and natural skin tones.
Character sheet for continuity, draw only what is in the requested crop:

### portrait.png

Square 1024 x 1024 avatar. Show ONLY Rosa's smiling face, neck and tops of shoulders, facing forward. Absolutely no other people, no chair, no objects, no scene. Plain solid light peach #ffe6c4 edge to edge, no disc, no border. Reduce the head size compared to the reference so her whole head including her ears and silver hair fits inside the central 80% diameter circular safe area. Aim for hair starting 15% below the top, head width 62% of canvas, chin at 75%, shoulders extend down to bottom edge. Bold iconic shapes legible at 60px. Her hair is one soft scalloped silver silhouette with no individual curls inside.

### hero.png

Landscape 1536 x 1024 full bleed. Center the couple horizontally, both heads in middle third, group fills 74% of height, full bodies and wheels with space underfoot. Just two women in the clear Seattle December morning after rain. By the south elevator at Capitol Hill Station, Rosa sits in three-quarter view facing slightly left, hands resting on her folded camel coat, head turned up toward June at her right. June stands close smiling back, hands in coat pockets. Clear chair geometry like reference 1 mirrored, including the far wheel partially seen and both front casters spaced apart. Make the outer thirds very calm, generous empty space. Background reduced to five simple flat shapes: a broad peach sky, sand platform, a small stationary persimmon streetcar with a bay window band and one tiny bright blue circular ramp button beside its doors on the left, two slim cream rails beside the high platform, a simple pale blue elevator portal with closed double doors at far right. No trees, skyline, reflections, or details. No other people. A hopeful intimate moment.
Image 4 is the first flat draft. Keep its exact two characters, setting, chair and color shapes. CORRECTION: pull the camera back and recenter so both women are smaller and positioned to the left of where they are in image 4. Center Rosa's head around 42% x and June's around 57% x. Leave 14% empty space above June and 12% below the wheels. Help us see the far rear wheel by bringing the wheelchair a little more towards a front view with a visible arc of the far large wheel on viewer left. Both casters visible. Preserve warm mutual gaze and tiny blue button on streetcar.

### gap.png

Landscape 1536 x 1024 full bleed. Image 4 is the finished station scene, use its exact two women, hair, colors, chair and style only. New composition. A very wide quiet view from slightly above and BEHIND the friends, looking downhill from Boren toward Terry Avenue in Seattle. They are tiny in the big space, about one quarter of canvas height, centered at 32% from left and 62% down. Rear three-quarter view moving AWAY toward upper right. June in persimmon walks immediately behind, her two hands holding the wheelchair handles. Offset her slightly so Rosa's silver hair, teal shoulder, and hand steadying a wheel rim are clearly visible. Show both big back wheels in perspective, small casters in front as visible. No faces needed. The story is the empty downhill route ahead. One broad cream sidewalk shape sweeps from wide foreground to narrow middle distance, a slim flat sand-colored alley crosses it just ahead of them, then the sidewalk continues to a lowered curb with a little bright yellow rectangle of tactile dots at an unmarked street crossing. No painted crosswalk or lane stripes. Simplest possible scenery, lots of empty planes: pale peach sky, low distant Seattle skyline in one continuous pale bay blue silhouette, muted plum-blue road and sand block building at left edge. Fine paper grain, warm winter sun disk. No textures of pavement, tiles, realistic details, railings, cars, streetcar, other people or clutter. A mild uncertainty in the long empty distance, calm, not sad.
Image 5 is an earlier draft to correct. ZOOM WAY OUT. Make the two figures HALF their height in image 5, together occupying a tiny 18% of canvas height. Lengthen the sidewalk dramatically. Show the slope with a sweeping diagonal from bottom left down toward the city at center right. More ground than sky, viewpoint up high looking down, distant flat skyline with NO Space Needle. Make the road muted blue-gray instead of bright purple. Give the alley definite width like a driveway across the flat walkway, further down the walkway an unmarked cross street with matching flush yellow tactile curb ramps on both sides, then continuation of the downhill sidewalk beyond, as in image 3. No steps. Keep the characters exactly as in image 5, only much smaller.

### arrive.png

Landscape 1536 x 1024 full bleed. Image 4 is the finished station scene; match those two women EXACTLY, in this new scene June has removed her orange coat. Happiest of the pictures. They have arrived at the fifth-floor Harborview clinic reception desk in Seattle, in warm morning light, with a precious moment to breathe. Intimate waist-up composition like image 3 but with generous 22% blank headroom. Both faces within middle third horizontally, eyes around 42% down. Rosa sits upright on left smiling up with delight into June's eyes. June on right is wearing JUST her mustard yellow turtleneck and blue jeans. She leans in close to hear, head tilted down looking right into Rosa's eyes with a big joyful curved smile, one mitten hand affectionately on Rosa's upper arm. Rosa rests both hands on the two folded coats on her lap, orange over camel, at 70% from top. Show chair back, push handle, armrests and upper arc of spoked wheel, rest of wheelchair below frame. Keep faces and folded coats fully inside middle 65% of height for a cropped card. Simplify background to large calm planes: warm pale peach wall, a rounded sand-colored reception counter on left with a small simple leafy plant and back of a dark computer monitor, and a clearly open pale bay blue elevator portal with yellow interior behind them at right. No numbers or arrows, no other people, patterns, shadows or details. No outdoor scene.
Image 5 is the first flat draft. Reframe that SAME illustration by pulling the camera back by a quarter. Zoom out and recenter. Raise the hands and both folded coats on her lap up to 68% of image height so they are fully visible even if the bottom fifth is cropped. Show more of the chair wheel and lower bodies at bottom. Keep generous blank peach area above heads. Keep characters and scene identical to image 5, with their smiles slightly wider as they share a moment of laughter.

</details>
