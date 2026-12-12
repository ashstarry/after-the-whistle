# Sam and the last song

## Character sheet

Sam, 34, has warm medium tan skin, short dark cocoa curls with one curl over his forehead, a small neat dark mustache, a rust orange collared jacket over a charcoal tee, dark navy jeans and brown boots.  
His adult sister has warm tan skin, a side-parted chin-length wavy dark cocoa bob, small gold hoop earrings, a long teal coat over a cream turtleneck, dark navy pants and brown boots.  
Sam uses two silver forearm crutches, each with a dark open C-shaped cuff just below the elbow, a short dark horizontal handgrip farther down the shaft and a dark rubber foot.

## Picks

- `portrait.png` — Sam’s forehead curl and mustache stay distinct in the 64 px and 120 px circles. I chose the wider framing for space above his hair.
- `hero.png` — The siblings turn toward each other in the raised side seats, with both crutches in reach and the audience reduced to two bands of color.
- `gap.png` — I moved the signal clear of his sister’s head and kept one broad crossing so both cuffs and shafts read against the wet street.
- `arrive.png` — They tap the beat together on the train. The center crop keeps their smiles, hands, crutch cuffs and the platform’s yellow edge in view.

I used built-in image generation with both approved flat samples on every pass. I sized the square portrait to 1024 px and used the project Python and Pillow to make `_sheet.png` with four 420 px high panels and two circular crops on cream. I reviewed the pictures at full size and sheet size. No alternates or changes to installed art.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image
p = Path('art/candidates/v2/show')
for name, width, height in [('portrait',1024,1024), ('hero',1536,1024), ('gap',1536,1024), ('arrive',1536,1024), ('_sheet',2510,420)]:
    with Image.open(p / f'{name}.png') as im:
        assert im.format == 'PNG' and im.size == (width,height)
        im.verify()
        print(name, width, height)
PY
```

<details>
<summary>Final prompts</summary>

Each prompt uses the shared text below followed by the corresponding picture text. The third reference was the matching installed JPEG. The fourth was a prior generated draft of the same scene, except for the train, which used the first theater draft for continuity.

```text
Use case: style-transfer. One full-bleed flat cut-paper picture-book illustration. Images 1 and 2 are the exact style guides ONLY. Borrow their extreme simplicity, flat colors, rounded silhouettes, tiny dot eyes and simple curved smiles. Do not depict their characters, hats, stadium or wheelchair. Image 3 is the old illustration to redraw for identity and narrative ONLY. Discard all its rendering and detail.
Character sheet for the series (show only what is in the requested framing):
Sam, 34, has warm medium tan skin, short dark cocoa curls with one curl over his forehead, a small neat dark mustache, a rust orange collared jacket over a charcoal tee, dark navy jeans and brown boots.
His adult sister has warm tan skin, a side-parted chin-length wavy dark cocoa bob, small gold hoop earrings, a long teal coat over a cream turtleneck, dark navy pants and brown boots.
Sam uses two silver forearm crutches, each with a dark open C-shaped cuff just below the elbow, a short dark horizontal handgrip farther down the shaft and a dark rubber foot.
Translate to just a few big solid paper shapes. Hair as a single scalloped shape. Two dark dot eyes, simple flat nose shape, one curved dark line smile. Rounded mitten hands. No contours, gradients, gloss, modeled light, realistic shading, 3D, folds, stitching, strands, or painterly brushwork. At most one flat shadow shape per figure. Very fine uniform paper grain. Generous negative space. Use cream #fff7e8, peach #ffe6c4, sand #f7e9d0, bay #a9d8de, cocoa #3a2a22, leaf #2f8f5b, sky #2f74d0, plum #7b5cc9, sun #ffc233, persimmon #e2562f, deep plum-blue, teal and natural skin tones. Warm, hopeful, confident adults. Invented people only, correct limbs. Absolutely no text, lettering, numbers, logos, symbols, signage, watermark or borders.
```

**portrait.png**

```text
SQUARE 1024 x 1024. A single portrait of Sam ONLY. One centered head and the tops of shoulders, smiling directly at us. PLAIN solid pale peach #ffe6c4 edge to edge behind him. Keep his entire head INCLUDING curls inside the central 80% diameter safe circle. Leave 14% clear peach space ABOVE the curls, generous margins at sides, chin at 77% height, jacket shoulders extending off bottom. No visible circle, no props, no crutches, no sister. Very large simple shapes, unmistakable curl silhouette at 60 pixels. Keep mustache small and separate from his smile. No beard texture.
Image 4 is the almost perfect first draft. Exactly reproduce Sam from image 4 with one small change: zoom OUT 12% so the entire head fits easily into the central 80%, showing more peach background above and on sides, with a little more jacket visible at the bottom. Do not draw a circle.
```

**hero.png**

```text
LANDSCAPE 1536 x 1024, 3:2. Inside Seattle's Paramount Theatre as the audience calls for an encore. Recompose image 3 with the two siblings large and CENTERED, heads at 44% and 57% of canvas width. Show them seated from heads to shins. Sam on left turns to his grinning sister on right, sharing a look of delighted anticipation. Side by side on red seats in a slightly raised side section. Exactly two parallel forearm crutches propped together against the outside of Sam's seat on viewer's left with both distinct open cuffs and both grips clearly visible. Hands relaxed in laps. Quiet outer thirds. Reduce entire theater to four big shapes: a warm plum field, a curved golden balcony sweeping up behind them with a row of seated audience dots, a low band of standing crowd dots on the main floor, and one broad pale golden wedge of stage light spilling from offscreen left up toward the balcony. No performers, no detailed crowd, no architecture detail. Warm and light.
Image 4 is the centered layout to preserve exactly. Keep that framing, boots in full view, same seat, paired crutches, same two siblings, same flat colors, triangle of light and clean empty space. Adjust only the audience. Turn the floating dots into a band of standing audience silhouettes across the floor in the distance, simple plum scalloped band topped by round multicolored heads like dots, and a similar row of smaller round heads with suggestions of shoulders just above the curved balcony. Make the atmosphere unmistakably a concert. No faces on any crowd members.
```

**gap.png**

```text
LANDSCAPE 1536 x 1024, 3:2. A very spare wide view downhill along Pine Street toward 5th Avenue on a December night after rain. Tiny pair seen FROM BEHIND side by side near center-right at the start of a crossing, just 20 percent of image height, considering the long way ahead. Sam left, sister right. Sam grips a forearm crutch in EACH hand, one on either side of his body with a dark cuff wrapped securely around each rust sleeve below elbow, two separate straight silver shafts reach the ground. Sister has hands in coat pockets. An immense broad striped zebra crossing leads from a lowered curb on wet concrete in foreground into the distance, ONE very clear graphic path. Use just a handful of chunky cream stripes. Make space feel big and quiet, uncertain yet hopeful. Simplify radically to five large shapes: deep plum-blue sky, two blocky flanking building silhouettes with just a few yellow window cutouts, pale bay pavement and the crossing. A simple green crossing light, round golden streetlamps receding downhill, a few flat blocks of yellow reflection. Generous empty space. No drawn details, cars, trees or other people. Light and welcoming.
IMAGE 4 IS THE EDIT TARGET. Preserve Image 4 exactly, including the small pair with the silver shafts visible ALL the way up to both elbow cuffs, the foreground tactile curb ramp, and all the colors and shapes except for two graphic corrections. First MOVE the tall green traffic light and its lamp post to the far RIGHT edge at x=93%, completely clear of the woman's head, with generous blue sky between her and the lamp. Second, REPLACE the three diagonal cream stripes at bottom left with broad HORIZONTAL cream bars parallel to the one under their feet. The single crossing must continue uninterrupted from foreground to distance, ALL stripes running left to right in the same direction, wider as they get closer to the viewer. Keep the street and the exact two people from image 4 unchanged otherwise.
```

**arrive.png**

```text
LANDSCAPE 1536 x 1024, 3:2. The joyful ending inside a southbound Seattle Link light rail train at Westlake. Two siblings on a blue bench, Sam left, his sister right, turn to each other leaning in with their widest curved smiles, tapping the beat of the last song on their own knees. Exactly two mitten hands per person, one hand gently lifted just off one knee, one resting on the other knee. Sam has both forearm crutches resting side by side against his outer shoulder on viewer's left with the two open C cuffs at shoulder level and two grips clearly visible. Golden light and cream interior. Behind them one big rounded rectangular train window showing the lit underground station platform with a simple column and yellow tactile edge strip of dots, no signs. A single grab pole at the extreme right. Only 4 large flat background shapes, plenty of breathing room. RECOMPOSE image 3 to center them both, pulled back for a horizontal card. Both heads fully INSIDE the central third, at x=43% and x=57%, TOP OF HAIR at y=24%, knees y=72%, clear generous top margin. Two thirds of the width is quiet background. Nothing important in top or bottom 15%. No music symbols or lines. Image 4 is this book's already drawn theater scene: copy its exact adult characters, their flat faces, clothes and paired crutches, but put them on the train, with much more delighted smiles and heads inclined toward one another.
```

</details>
