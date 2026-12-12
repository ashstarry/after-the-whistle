# Mira’s Saturday night

[Compare the six candidates](../../art/candidates/scenes/airport/_sheet.png). Each row shows A on the left and B on the right.

## Picks in order of preference

- **Hero A** beats B because Mira’s gaze leads straight down the empty jet bridge to the terminal light. B gives a closer match to the portrait’s front view.
- **Gap B** beats A because looking over Mira’s shoulder puts the viewer beside her for the long stretch ahead. A shows her profile and joystick more clearly.
- **Arrive A** beats B because the shared smile and the clerk’s grip on the suitcase remain clear at small sizes. B shows the whole chair and more wet pavement.

## Continuity and review

I attached the approved airport portrait to every generation. I chose a charcoal headrest and right-hand joystick, dark trousers, ivory shoes and a ribbed teal case that first appears in the garage. The same fictional clerk wears a navy jacket and burgundy tie in both greetings. The light comes from the hotel window and the entrance stays outside the frame. The station and hotel surroundings are illustrative.

I inspected each picture at full size for likeness, hands, faces, chair geometry, clutter and unwanted writing or marks. I regenerated Gap A to remove an extra rear caster, then widened it to make Mira smaller and soften the cars behind her. I revised Gap B to remove a misplaced Space Needle. Both hero and arrival pairs passed on the first round.

All six candidates and the labelled sheet are complete. No requests for other owners. App installation stays with the lead.

## Verify from the project root

This checks the file set, image dimensions and every 512-pixel-wide sheet thumbnail against its source.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops
d = Path("art/candidates/scenes/airport")
names = [f"{s}_{v}.png" for s in ("hero", "gap", "arrive") for v in "ab"]
assert {p.name for p in d.iterdir()} == set(names + ["_sheet.png"])
with Image.open(d / "_sheet.png") as sheet:
    assert sheet.format == "PNG" and sheet.size == (1084, 1242)
    for i, name in enumerate(names):
        with Image.open(d / name) as im:
            assert im.format == "PNG" and im.size == (1536, 1024)
            x, y = 20 + i % 2 * 532, 90 + i // 2 * 391
            tile = sheet.crop((x, y, x + 512, y + 341))
            thumb = im.resize(tile.size, Image.Resampling.LANCZOS)
            assert ImageChops.difference(tile, thumb).getbbox() is None
            print(name, im.size, "matched sheet")
PY
```
