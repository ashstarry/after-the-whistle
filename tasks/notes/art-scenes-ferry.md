# Walter and Juniper

Six 1536 × 1024 PNGs and a labelled Pillow sheet with 512 px previews are in `art/candidates/scenes/ferry/`. I checked every painting at full size and compared the set on the sheet.

## Picks, best first

- **hero_b** over hero_a — The open doors frame Walter’s smile and the handle stands out against the train. In A the doors frame Juniper.
- **gap_a** over gap_b — The smaller figures leave both stretches of stripes, the open median and the tactile paving easy to follow. B gives the pair more prominence.
- **arrive_a** over arrive_b — Juniper asleep on her paws gives Walter’s phone call a peaceful ending. B shows the wake more clearly and keeps Juniper awake.

## Choices and redo

I attached the approved portrait to every generation and used hero_a as the full-length reference for the rest. I chose a cobalt work jacket, charcoal trousers, brown shoes and a chestnut leather harness with a brass handle. Juniper stays on Walter’s left. The handle folds back when she rests.

I replaced the first gap_a because the raised island appeared to block the walking path. The higher viewpoint shows the opening and puts both travellers farther back from the raised dots. I used an illustrative median to separate the two mapped stretches. Its actual design is unverified.

All requested files are complete. The lead owns selection and installation in the app.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops

folder = Path("art/candidates/scenes/ferry")
with Image.open(folder / "_sheet.png") as sheet:
    assert sheet.format == "PNG" and sheet.size == (1084, 1221)
    for row, scene in enumerate(("hero", "gap", "arrive")):
        for col, variant in enumerate("ab"):
            name = f"{scene}_{variant}.png"
            with Image.open(folder / name) as art:
                assert art.format == "PNG" and art.size == (1536, 1024)
                x, y = 20 + col * 532, 16 + row * 397
                tile = sheet.crop((x, y, x + 512, y + 341))
                preview = art.resize(tile.size, Image.Resampling.LANCZOS)
                assert ImageChops.difference(preview, tile).getbbox() is None
                print(name, "OK")
PY
```
