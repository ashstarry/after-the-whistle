# Mai and the twins

## Character sheet

Mai is a young adult with warm golden-tan skin, dark cocoa curls in a high scalloped bun, a loose curl at each temple, and a persimmon raincoat with a cream-lined hood down, navy pants and brown boots.  
The two-year-old twins have warm golden-tan skin and dark curls. One wears a periwinkle-blue pom-pom knit hat, coat and mittens, the other a sun-yellow pom-pom knit hat, coat and mittens.  
Their deep teal double stroller has two distinct seats side by side, dark harnesses and a shared push bar. Blue sits on the viewer’s left from the front, yellow on the viewer’s left from behind.

## Picture choices

- `portrait.png` shows Mai alone against peach. I regenerated it with more space above the bun so the full silhouette fits both round crops.
- `hero.png` centers the three smiles beneath the Market clock, with three loaves for the bakery and the hands at 10:45 on a blank dial.
- `gap.png` keeps the family at the lowered curb and lets the stripes carry the eye across Alaskan Way to the separate bike path and Pier 59.
- `arrive.png` brings both little mittens and Santa’s returning wave into the wide crop. I regenerated it to clear the top edge and extend both stroller seats through the bottom.

## Review

I checked the four picks at full size and at 420 px high on `_sheet.png`, including the 64 px and 120 px circular previews on cream. I also checked the center 70% of the arrival image. Both hats, all faces and all three waves remain visible. The candidate set is complete. The lead owns installation.

Run from the project root to verify PNG integrity and dimensions.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image
folder = Path("art/candidates/v2/market")
sizes = dict.fromkeys(("hero", "gap", "arrive"), (1536, 1024))
sizes.update(portrait=(1024, 1024), _sheet=(2550, 452))
for name, size in sizes.items():
    with Image.open(folder / (name + ".png")) as im:
        assert im.format == "PNG" and im.size == size, name
        im.verify()
        print(name, size, "OK")
PY
```
