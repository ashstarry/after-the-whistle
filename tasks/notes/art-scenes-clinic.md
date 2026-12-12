# Rosa and June at Harborview

[View the six labelled candidates](../../art/candidates/scenes/clinic/_sheet.png). Each row compares A on the left with B on the right. The six original PNGs are in `art/candidates/scenes/clinic/`.

## Picks

- **Hero A** ranks ahead of B. A shows the whole chair, lift, raised platform and blue button together. B gives their smiles more space but crops the chair.
- **Gap A** ranks ahead of B. The two tactile ramps line up across the unmarked road and June stands directly behind Rosa. B shows the slope and alley more clearly, but the distant ramp faces sideways.
- **Arrive A** ranks ahead of B. June’s hand on Rosa’s arm and their close smiles carry the ending at small sizes. B gives a clearer view of the open lift and more room beside the pair.

## Choices and review

I used built-in image generation with the approved `portraits/clinic_b.png` attached first every time, followed by `look-b/b02_gap.png` and `look-b/b01_hero.png` for gouache and light. I added `hero_a.png` as the fourth reference on every subsequent scene to keep June, Rosa and the chair consistent. All paths here are relative to `art/candidates/` except the scene files.

I gave June a silver-streaked bob, round glasses, an ochre sweater and a rust raincoat. Rosa wears her portrait cardigan with a folded camel coat on her knees outdoors. June’s coat joins it at the desk. I left the floor number off the open lift and kept the streetcar unbranded. These are fictional illustrations, with the route compressed to make the alley and crossing visible together.

I reviewed each generation at full resolution for faces, fingers, wheel placement, character continuity, clutter and stray writing. I used Pillow only for the labelled sheet and checks.

- **Hero** needed no redraws.
- **Gap A** took two redraws. Rosa’s hand was off the wheel in the first view. June held the chair back in the next, so I moved the viewpoint directly behind them.
- **Gap B** took one redraw to remove white crossing marks and simplify the street.
- **Arrive A** took one redraw to make June’s standing lean clear.
- **Arrive B** took one redraw to bring both rear wheels and front casters into view.

No outstanding requests. The lead owns installation into the app.

## Verify from the project root

The following checks the six PNGs and compares each 512-pixel-wide sheet image with its source.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops
d = Path("art/candidates/scenes/clinic")
with Image.open(d / "_sheet.png") as sheet:
    assert sheet.format == "PNG" and sheet.size == (1072, 1195)
    for r, scene in enumerate(("hero", "gap", "arrive")):
        for c, variant in enumerate(("a", "b")):
            path = d / f"{scene}_{variant}.png"
            with Image.open(path) as im:
                assert im.format == "PNG" and im.size == (1536, 1024)
                tile = im.convert("RGB").resize((512, 341), Image.Resampling.LANCZOS)
                x, y = 16 + c * 528, 16 + r * 393
                actual = sheet.crop((x, y, x + 512, y + 341))
                assert ImageChops.difference(tile, actual).getbbox() is None
                print(path.name, "OK")
PY
```

## Final prompt set

Use the shared direction followed by the scene direction and the chosen framing. For all but Hero A, use the fourth reference for continuity of the friends, wheelchair and clothing.

Story illustration. Produce one full-bleed landscape 1536 x 1024 (3:2) painting for an illustrated Seattle trip. Reference 1 is the exact fictional lead character Rosa; match her face faithfully, including her rounded cheeks, warm brown skin, eyes, smile, short natural silver curls, pearl studs and teal knit cardigan over a cream crewneck. She is a Black woman of 67. No hat. Navy trousers and brown leather shoes. Her friend June is a fictional East Asian woman of 65, with chin-length straight dark bob streaked silver, round thin dark eyeglasses, ochre knit mock neck sweater, blue jeans and brown ankle boots. Outdoors June wears a rust-orange mid-thigh raincoat, hood down. Rosa keeps her cardigan visible with a folded camel coat over her knees. Rosa's black-upholstered manual wheelchair has silver tubing, two rear push handles, exactly two large spoked rear wheels with concentric silver hand rims and two small swivelling front casters, feet supported by footplates. Realistic anatomy and chair geometry, natural occlusions. Exactly two people.
References 2 and 3 ONLY for painting style and golden light, ignore their people, stadium and buildings. Warm, lovingly hand-painted picture-book gouache with luminous edges, soft dry brush and broken opaque pigment on paper. A clear December morning just after rain, pale blue shadows and buttery gold sun, kind and hopeful. Simpler composition than references, the friends make one clear subject. Big restful shapes with quiet space on one side, no clutter. Strictly wordless. No writing, numbers, letters, logos, signage, labels, marks, icons, watermarks or captions anywhere. Leave all displays entirely blank.

### Hero

At the south elevator exit of Capitol Hill Station at Denny Way. Rosa has just turned her face toward June, smiling up hopefully, June smiles down in reply. Behind them a glimpse of glass and brushed metal elevator doors. On Broadway a modern coral red Seattle streetcar waits beside its raised boarding platform. Its small circular bright blue ramp button glints on the exterior beside the streetcar door, completely unmarked. Twin steel rails shine in wet pavement.

#### hero_a.png

Medium wide three-quarter front view at seated eye height. Group them on the right, June standing close beside the chair, both her hands comfortably tucked in her coat pockets. Rosa's hands rest gently on her folded camel coat. Show the whole chair with room below the wheels. The streetcar recedes into a soft luminous distance towards the left, with a broad expanse of quiet sky and glistening pavement.

#### hero_b.png

Paint a new composition distinct from reference 4. Intimate medium portrait of the two friends framed from Rosa's knees up, as seen from the platform. Position June to the LEFT of Rosa this time. June stands with hands in coat pockets, her head tilted down towards Rosa. Rosa's hand rests softly on the camel coat. Faces close, engaged in an inside joke. Silver push rim partly cropped below. Frame them together in the left half beside a narrow sliver of metal elevator doors. Place the waiting streetcar further behind to their right, side door aligned with the edge of the platform and tracks running directly under the streetcar, curving into the foreground. Let the far right dissolve into an airy expanse of pale sky and light on wet ground. Restrain detail, a few bold strokes.

### Gap

A NEW location, very wide establishing shot looking DOWN the sloping Seattle sidewalk of Jefferson Street from the uphill Boren side toward Terry Avenue. The two friends are TINY in the middle distance, about one fifth image height. Seen from BEHIND and slightly to one side, moving away together down the gentle but clear grade. June walks immediately behind the chair holding both rear handles. Rosa actively guides the wheels, hand on the near silver push rim. They are safely on the wide sidewalk. Show two distinct interruptions to the walkway. First a narrow asphalt service alley entering from a gap between buildings and cutting straight across the pavement, then further down at the next corner a lowered curb ramp with a small yellow pad of tactile bumps leading straight to an UNMARKED Terry Avenue crossing. Absolutely NO painted crosswalk stripes or lines. Simple quiet scene, no traffic. Sunlit modern medical blocks, sparse winter branches, distant soft blue city silhouettes, glowing patches of wet concrete. No streetcar, stadium, clock tower or station here.

#### gap_a.png

From a long way back and above, view DIRECTLY from behind the pair looking straight down the hill. Their tiny silhouettes overlap. Place June EXACTLY CENTERED BEHIND Rosa, very slightly offset, two hands shoulder-width apart, one wrapped around each push handle. Show Rosa's silver curls to one side of June and one teal sleeve reaching down to grip the silver handrim. They occupy just 18% of the picture height, on the left half of the scene. The alley runs across the foreground from between simple buildings on the left. The pair are just beyond it. The sloping sidewalk ENDS directly ahead of them at a transverse side street. A lowered curb with yellow bumpy tactile rectangle at this end faces the direction they are traveling. Plain smooth grey asphalt extends across the entire frame there. A matching ramp opposite. No paint or stripes of any kind. No trees blocking the ramp. Soft light. VERY SIMPLE loose large masses without detailed windows or trees. Let a large area of the street on the right glow almost empty.

#### gap_b.png

High bird's eye view, from the edge of a low rooftop. Emphasize people small in the frame and a steep perspective looking down a diagonal sidewalk, medical buildings on the right, road on the left. The two tiny women still clearly defined in the lower right middle distance, descending toward the upper left. Rosa has her arm extended down and left and her fingers wrapped around the nearest large wheel's pushrim. June's two hands grasp the two push handles. The alley comes from the right across the walkway just in front of them, then the main sidewalk ENDS at the ramp leading down to the side street, absolutely plain asphalt with no surface markings, no stripes, no paint, uninterrupted wet grey-blue paint wash. No white lines anywhere. Leave the left third a calm expanse of this pavement reflecting a few pale golden strokes. Few elements, simplified buildings and minimal vegetation. No railings, lamp posts or bollards.

### Arrive

NEW location. Inside the fifth-floor Harborview clinic in the Ninth & Jefferson Building. By a low, warm pale oak check-in desk, Rosa smiles up at June, who bends close to hear her. A quiet shared moment of relief between old friends, natural eye contact. They are both indoors, outerwear removed. June is wearing just her ochre cable knit turtleneck sweater and jeans, Rosa her teal cardigan and cream shirt. BOTH the folded rust-orange raincoat and camel wool coat are now stacked across Rosa's knees, her hands resting easily on them. Brushed metal elevator doors stand OPEN behind the friends, with a softly lit empty cabin and handrail visible. No numbers or displays. Warm sunlight pouring from tall windows, broad creamy walls, one potted plant on desk and the plain back of a small computer monitor. No papers. No other people. No streetcar or outdoor elements.

#### arrive_a.png

Intimate seated-eye-level close painting of friends at the desk, from Rosa's lap up. Rosa faces slightly right, her smile in three-quarter view. June is STANDING on the right, bending from the waist to listen closely with a gentle smile, one hand lightly on Rosa's upper arm, her legs outside the composition. Group them close together on right with wheelchair armrest, curved silver rim at lower edge. Low counter enters from left, with airy negative space in light above it. Make faces the heart of the painting. Simplify the background to soft fields of light.

#### arrive_b.png

Wider full-figure composition with both friends gathered left of centre facing a low curved reception desk on the right. June leans forward from Rosa's left in the image to listen, her hands comfortably in her jeans pockets. See the entire wheelchair nearly head-on from a slight angle, with both big spoked rear wheels clearly visible either side of her hips, and both small casters visible in front. Even the far rear wheel needs to be visible touching the floor. Clear space around its wheels. A large quiet sunlit side of the curved counter in the foreground and long pools of light on polished floor. Keep the surroundings understated.
