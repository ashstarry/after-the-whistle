# Ferry character sheet

- Walter is a blind older Black man with warm deep brown skin, short silver curls at his temples, a neat full silver beard and mustache, dark rectangular sunglasses and a tan flat cap.
- He wears a cobalt blue collared jacket over a cream crewneck sweater, dark cocoa trousers and brown shoes.
- Juniper is a golden retriever with floppy honey ears at Walter’s left, wearing a brown working guide harness with a rigid U-shaped brass handle and brown grip.

The original portrait includes both faces, so I chose to keep Juniper beside Walter in the avatar. I used the case for the call to his daughter and left the ferry unmarked.

## Selected pictures

- `portrait.png` — I brought Juniper up beside Walter’s beard to keep both faces clear in the 64 px and 120 px circles.
- `hero.png` — The open Link doorway frames Walter listening to his phone, with Juniper and his feet clear of the tactile strip.
- `gap.png` — The pair wait behind the raised dots on Columbia Street while two stretches of crossing lead downhill toward the bay.
- `arrive.png` — I widened the view of Walter calling his daughter as Juniper settles at his feet so both fit after a 15% crop at top and bottom.

I used built-in image generation with both approved flat samples for every pass. I checked each picture at full size and at 420 px high, both avatar crops and the wide arrival crop. Only the candidates and sheet in `art/candidates/v2/ferry/` are for review. The installed JPEGs are unchanged. No outstanding work for this task.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image
root = Path("art/candidates/v2/ferry")
sizes = dict(portrait=(1024,1024), hero=(1536,1024), gap=(1536,1024), arrive=(1536,1024), _sheet=(2550,452))
for name, size in sizes.items():
    with Image.open(root / (name + ".png")) as im:
        assert im.format == "PNG" and im.size == size
        im.verify()
        print(name, size)
PY
```

<details>
<summary>Built-in image prompts</summary>

Each prompt used this shared opening, followed by its scene direction. Images 1 and 2 were the approved flat hero and portrait. Image 3 was the corresponding original JPEG for each first pass. The portrait revision also used its first draft as image 4. The street and cabin used the selected hero as image 4. The final cabin revision used the first cabin draft as image 3.

Use case: style-transfer. Redraw image 3 as ONE full-bleed cut-paper picture-book illustration. Images 1 and 2 are the exact approved style references only. Ignore their characters and setting. Image 3 supplies the fictional identities and story only. Discard ALL of its paint, realism, detail, shading and light effects.
[Insert the three character lines above verbatim.]
Match the bold graphic simplicity of images 1 and 2. Very few broad, rounded, solid flat colored paper shapes layered edge to edge. Fine even paper grain, no outlines, no gradients, no gloss, no 3D, no shadows except at most one solid shadow shape per figure. Hair, beard and ears as single silhouettes, no individual hairs. Tiny dot eyes for dog, solid opaque cocoa sunglasses for Walter, a simple nose shape and one warm curved smile stroke, rounded mitten hands. Dignified, capable, adult, kind. Simple background of 3–5 calm planes with generous empty space. Cream #fff7e8, peach #ffe6c4, sand #f7e9d0, bay #a9d8de, cocoa #3a2a22, leaf #2f8f5b, blue #2f74d0, plum #7b5cc9, sun #ffc233, persimmon #e2562f, natural skin and the specified character colors. Absolutely no text, letters, numbers, writing, markings, signage, brand marks or logos. No extra limbs, accessories, people, cane or leash.

**Portrait**

Square 1024 x 1024 map avatar. Plain solid peach #ffe6c4 background to all four edges. Front-facing, smiling Walter head and shoulders with just Juniper's much smaller smiling head tucked close at his shoulder on viewer RIGHT, exactly as in image 3. Crop above harness and hands. Give more breathing room than the samples: both heads including entire flat cap and ears fit INSIDE an imaginary centered circle of 80% image diameter. Top of hat 13% below top edge, clear peach margins left and right. Shoulders can bleed out bottom. No drawn circle, no frame, no props. Large ultra-simple, instantly legible at 60 pixels.
Image 4 shows the exact desired character design but the dog is too low and too far right. Correct this. Pull back: slightly smaller faces, Walter's head just 54% of canvas width. Bring the dog UP, pressed cheek to cheek with Walter, her head beside his beard, her chin level with the bottom of his beard. Center the heads as a group so both fit entirely within the circular avatar. Show a little more blue jacket below at bottom. No visible circle. Output exactly 1024x1024.

**Platform**

Landscape 1536 x 1024. A hopeful morning. Full-length front view, the pair grouped large in middle third of frame with generous space above Walter's cap and below feet. Walter has just stepped off the train onto the underground Pioneer Square Link platform. His RIGHT hand (viewer left) holds a small solid dark phone at his right ear as he listens with a smile. His LEFT hand (viewer right) firmly grips the horizontal top of the rigid brass U handle, its two straight sides clearly attached to Juniper's brown harness. Golden dog stands ready, facing us on viewer RIGHT. Both safely on sand-colored platform well forward of the yellow dotted tactile strip BEHIND their feet. Behind Walter one simple warmly lit open train doorway framing his head. Straight-on view. Quiet outer thirds, extremely spare: cream train side with bay-blue band and two large rounded window shapes, a plain plum arch above. No interior details, no scenery clutter.

**Crossing**

Landscape 1536 x 1024. Wide scene, looking steeply downhill on Columbia Street toward 1st Avenue, Seattle. See image 4 for the characters' exact flat design only. Follow image 3's street geometry but make Walter and Juniper SMALL, only one quarter of the picture high, at lower right, seen from BEHIND, still and listening, waiting calmly on the sidewalk just BEFORE the yellow tactile dots of a lowered curb. Show the temple of Walter's sunglasses. Golden dog to viewer LEFT of Walter, Walter's left hand on the rigid brass U handle connected to her harness. Both face away downhill. The enormous empty road is the subject: ONE bold diagonal zebra path of broad cream stripes leads across the muted plum-blue wet road toward the bay, in two aligned stretches separated by a slim median. Two strong simple cocoa traffic lights with a single red circle illuminated at top of each, one near and one far. Warm light after rain shown by a few flat glints. Reduce distant city to two solid terracotta building silhouettes framing one bay-blue water band below peach sky. No fussy windows, vehicles or trees. Keep the space huge and spare, a little uncertain but hopeful.

**Cabin**

Landscape 1536 x 1024. This is the happiest moment of the story. See image 4 for exact flat character design. Zoom out from image 3! Center the group in the middle third, all of Walter and Juniper WITHIN THE MIDDLE 60% OF IMAGE HEIGHT, including cap, feet and paws. Leave at least 20% blank space at TOP and 20% empty sand floor at BOTTOM for cropping to a panoramic strip. Aboard ferry passenger cabin, Walter sits on a simple teal bench facing us, head tilted back slightly, beaming joyfully as he calls his daughter. His right mitten hand holds a cocoa phone against his right ear (viewer left), left hand resting on knee. Juniper lies curled up peacefully at his feet to viewer RIGHT, eyes shut, chin on front paws, brown harness still on with rigid brass U handle folded back flat over her back. Wide rounded cabin window behind them, a peach morning sky with yellow sun disk, sunny blue-green water with a simple curved white wake opening up to the receding Colman Dock on the right: reduce terminal to one small golden glass rectangle on pilings linked to a slender raised walkway. Extremely spare and warm. No other boats, no markings, no detailed skyline.

**Cabin crop revision**

Landscape 1536 x 1024. Edit image 3, the ferry cabin. Image 4 is the matching character reference. Preserve the joyful moment exactly, but ZOOM OUT to a wider view of the ferry cabin. Shrink the composition by 20 percent and move both figures up and right together. Show MUCH MORE EMPTY FLOOR below the dog and man's shoes, fill the entire bottom quarter of the canvas with uninterrupted flat sand-colored floor. Make the seated man occupy only the central HALF of the height of the composition, from 23% to 76% down the page. His smiling face should be at 41% from left, dog's sleeping face at 56% from left. Center the two of them together. Both visible in full with lots of breathing room all around, safely away from edges. Keep Walter joyfully smiling, head slightly lifted, his right hand at his ear on a phone call to his daughter, left hand resting on knee. Juniper curled up resting at his feet with the rigid U-shaped guide handle folded down against her back. Same teal bench, big cabin window, blue-green bay with cream wake curving back to the small glass terminal and elevated walkway on pilings at the right, peach sky, sun disk. Unmarked vessel. No added details. Full bleed.

</details>
