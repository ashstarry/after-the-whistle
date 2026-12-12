# Encore scene review

## Picks in order of preference

- **hero_a** ahead of hero_b. Rosa’s three-quarter smile is closest to the portrait, both grips read clearly, and the rain-streaked glass leaves room on the left.
- **gap_b** ahead of gap_a. The open paving makes the distance to the ramp tangible, and the pair’s shared glance stays clear without competition from the skyline.
- **arrive_b** ahead of arrive_a. Mia’s small victory fist makes the goal retelling legible, while the wider A gives the window and parked walker more room.

## Continuity and review

I attached the approved portrait for every generation and used hero_a as the pair reference thereafter. I chose a high ponytail, coral tie and scarf for Mia to distinguish her deep blue coat from Rosa’s navy one. Rosa stays bareheaded as in the portrait. The burgundy rollator has black grips and a padded seat. The night lighting comes from the arena, path lamps and train interior. The campus view is illustrative.

I redid gap_b once. The first version put the pair too close to the viewer with the station behind them. The replacement looks over their shoulders toward the ramp. No other redraws were needed.

I inspected all six at full size for character continuity, hands, faces, walker details, visual clutter and stray writing. Both walking views show four wheels. I also reviewed the labelled Pillow sheet at 512 px per picture. No outstanding work or requests for other owners.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops
folder = Path("art/candidates/scenes/encore")
names = [f"{scene}_{v}" for scene in ("hero", "gap", "arrive") for v in "ab"]
assert {p.stem for p in folder.glob("*.png")} == set(names + ["_sheet"])
with Image.open(folder / "_sheet.png") as sheet:
    assert sheet.size == (1084, 1216) and sheet.format == "PNG"
    for i, name in enumerate(names):
        x, y = 20 + 532 * (i % 2), 52 + 400 * (i // 2)
        tile = sheet.crop((x, y, x + 512, y + 341))
        with Image.open(folder / (name + ".png")) as im:
            assert im.format == "PNG" and im.size == (1536, 1024)
            thumb = im.resize(tile.size, Image.Resampling.LANCZOS)
            assert ImageChops.difference(tile, thumb).getbbox() is None, name
            print(name, im.size, "matches sheet")
PY
```
