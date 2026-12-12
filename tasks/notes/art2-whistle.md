# Whistle character sheet

Dad, about 70, warm light skin, silver-gray side curls and a broad gray mustache, navy knit hat with one bright green stripe, olive jacket over cream.  
His adult daughter, about 40, warm light skin, auburn hair in a loose round bun, rust-red coat, dark trousers and brown shoes.  
Dad’s dark manual wheelchair has two large cream-spoked rear wheels, two small front casters, twin push handles and a blue, green and cream plaid lap blanket.

## Picks in `art/candidates/v2/whistle/`

- `portrait.png` — Dad alone on peach, with room around his striped hat and both ears at 64 and 120 px. Exported at 1024 square with `sips -z 1024 1024`.
- `hero.png` — Redrew the stadium scene to center their faces and keep her hand on his shoulder, with the bay and skyline beyond the field.
- `gap.png` — Chose the smaller pair and cream stadium arch to emphasize the distance to the blank clock tower across the wet sidewalk. Kept the closer first version as `gap_b.png`.
- `arrive.png` — Redrew the train scene to keep the group together in the card crop, with Dad laughing as the worker welcomes them aboard.

Reviewed all five images full size and at 420 px high. Built `_sheet.png` with Pillow and checked both round crops. No outstanding artwork. Installation remains with the lead.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image
p = Path("art/candidates/v2/whistle")
for name in ("portrait", "hero", "gap", "gap_b", "arrive", "_sheet"):
    size = {"portrait": (1024, 1024), "_sheet": (2550, 452)}.get(name, (1536, 1024))
    with Image.open(p / (name + ".png")) as im:
        assert im.format == "PNG" and im.size == size
        im.load()
        print(name, im.size)
PY
```

## Built-in image generation prompts

Each prompt used the shared text below, followed by the indicated scene text. References 1 and 2 were `hero.png` and `portrait.png` from `art/candidates/style/flat/`. Reference 3 was the flat sample `arrive.png` for arrival and the first sidewalk draft `gap_b.png` for the final sidewalk.

<details>
<summary>Shared text and scene prompts</summary>

Use case: illustration-story. Reference 1 is the approved flat stadium illustration, reference 2 the approved flat portrait. Match their exact invented characters, simple shapes, proportions, colors and very fine paper grain. Series character sheet (draw only what is in the requested frame):
[Insert the three character lines above verbatim.]
Flat cut-paper picture-book illustration. Large solid shapes, no outlines, no gradients, no realistic shading, no 3D. Tiny cocoa dot eyes, simple nose shape, one smile curve, flat hair, rounded mitten hands. Warm, capable, dignified adults. Cream #fff7e8, peach #ffe6c4, sand #f7e9d0, bay #a9d8de, cocoa #3a2a22, leaf #2f8f5b, sky #2f74d0, plum #7b5cc9, sun #ffc233, persimmon #e2562f. Absolutely no text, letters, numbers, signage, logos, brands, extra limbs or watermarks.

**portrait.png**

Square 1024 x 1024. Redraw reference 2 ZOOMED OUT with generous plain peach #ffe6c4 margins. One centered front-facing head and shoulders of smiling Dad only. No one else, no hands, no wheelchair, no props. Keep the exact wide mustache and navy cap with bright green stripe. Make the entire head including ears and hat occupy only 64% of canvas width and 63% of its height. Leave 16% empty peach above the hat and 18% either side of the ears. Center face at mid-frame. Show olive shoulders continuing off bottom. Optimize for a 60px avatar. Full square peach background, no drawn circle or border.

**hero.png**

Landscape 1536 x 1024. Recompose reference 1. Move the pair to the very CENTER of the picture. Dad and daughter large, both faces within the middle third of image width, heads around 40% down the frame, the two outer thirds empty of people. Show full chair and feet. Daughter leans in from just left of center, one hand resting on Dad's shoulder. Dad sits upright beaming back up at her, hands on his plaid blanket. They are on a wheelchair platform high in an open-air American football stadium in Seattle after rain. Simple low cream rail. Below them one green field shape and a small yellow goalpost, one band of crowd dots. Beyond that a tiny distant cut-paper city silhouette across a thin strip of bay blue water and low golden sun against a vast peach sky. Very sparse and calm. No details on skyline, field or crowd. Heartfelt late afternoon.

**gap_b.png**

Landscape 1536 x 1024. A very wide quiet establishing shot outside after rain, at golden hour. Small characters, plenty of empty space. In the lower left third, daughter walks to the RIGHT pushing Dad with both hands on his chair's handles. They are seen from slightly behind in three-quarter profile, looking forward to the right, just 24% of image height. Make both big wheels and both front casters distinct. Two long flat shadows fall left. One big sweeping warm sand-colored wet sidewalk leads diagonally toward the upper right, with a few simple flat bay-colored puddle shapes. A lowered curb with a bright yellow dotted tactile strip and short white striped crossing ahead of them on the right. In the distance at upper right a small red-brick railway station with a tall slender clock tower and a perfectly BLANK cream disk for a clock, no hands, no marks. Behind them far left the simple arched stadium roof and two rounded street trees. Peach sky and a low yellow sun. Reduce landmarks to bold silhouettes, generous negative space, no crowds, no other people. The long distance to go is the story. Quiet uncertainty and hope.

**gap.png**

Landscape 1536 x 1024. A very wide quiet establishing shot outside after rain, at golden hour. Small characters, plenty of empty space. In the lower left third, daughter walks to the RIGHT pushing Dad with both hands on his chair's handles. They are seen from slightly behind in three-quarter profile, looking forward to the right, just 24% of image height. Make both big wheels and both front casters distinct. Two long flat shadows fall left. One big sweeping warm sand-colored wet sidewalk leads diagonally toward the upper right, with a few simple flat bay-colored puddle shapes. A lowered curb with a bright yellow dotted tactile strip and short white striped crossing ahead of them on the right. In the distance at upper right a small red-brick railway station with a tall slender clock tower and a perfectly BLANK cream disk for a clock, no hands, no marks. Behind them far left the simple arched stadium roof and two rounded street trees. Peach sky and a low yellow sun. Reduce landmarks to bold silhouettes, generous negative space, no crowds, no other people. The long distance to go is the story. Quiet uncertainty and hope. Reference 3 is the first draft of this scene to revise. Zoom out, shrink both people and chair as a single unit to HALF their size in reference 3, placed in the lower middle-left, so they are small in a big space. Show daughter from a rear three-quarter angle clearly holding the two dark projecting handles. Make the arched roof of the stadium very recognizable as one big cream arch above the blue stadium. Keep the station, trees, yellow strip and crosswalk.

**arrive.png**

Landscape 1536 x 1024. Reference 3 is the scene to reframe. Zoom OUT and move group toward the CENTER. All three faces must cluster in the middle third of the image width. Leave a generous empty area of sky and train above all heads (top 22% clear) and empty platform below feet and wheels (bottom 17% clear). Show all three adults full length with the tallest person only 60% of image height. Dad in the very center laughs joyfully with a small open smile, looking up at a friendly adult Black male station worker with short dark curls in a plain blue vest over cream walking just to the right, gesturing toward the open train door. His daughter smiles with relief just behind him on the left, both hands on the push handles. The happiest scene in the series. Three huge calm background shapes: warm plum-blue dusk sky, sand-colored platform, unmarked bay blue-green commuter train with glowing yellow windows and an open warm yellow door at right. No other people.

</details>
