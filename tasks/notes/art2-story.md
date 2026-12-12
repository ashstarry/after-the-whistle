# Opening story illustration

Dad is about 70, with warm light skin, silver-gray side curls, a broad gray mustache, a navy knit hat with one bright green stripe and an olive jacket over cream.  
His grown daughter is about 40, with warm light skin, an auburn round bun and a rust-red coat with a broad collar and dark round buttons.  
His dark manual wheelchair has cream-spoked large rear wheels, small front casters and twin push handles. A blue, green and cream plaid blanket covers his lap.

## Ranking for the opening page

1. **B · story_b.png** — Her cheek brushes his hat as he looks up laughing. The close framing and hand around his shoulder make the news feel personal. My pick for the opening.
2. **C · story_c.png** — His raised hand and the goalpost make the game immediately clear. The wider view shows the most of the wheel. I angled his gesture up above the field to keep his hand clear of the left fade.
3. **A · story_a.png** — The quiet side-by-side pose leaves the most open peach space. Dad’s hat meets the right edge and the stadium is less visible.

I used the approved whistle hero, arrival and portrait as references for each generation. I chose continuous peach sky over the early blue panels and kept the page fade out of the PNGs. I checked all three at full size, on the 600 px high sheet in A–B–C order, and in a simulated centered 790 × 860 cover crop with a cream fade across the left third. B’s lower stadium and blanket extend into the fade. Both faces and the hand on his shoulder stay clear.

All requested artwork is complete. The page itself is unchanged.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops
folder = Path("art/candidates/v2/story")
sheet = Image.new("RGB", (1440, 600))
for i, key in enumerate("abc"):
    with Image.open(folder / f"story_{key}.png") as im:
        assert im.format == "PNG" and im.size == (1024, 1280)
        im.load()
        sheet.paste(im.convert("RGB").resize((480, 600), Image.Resampling.LANCZOS), (480*i, 0))
        print(key, im.size)
with Image.open(folder / "_sheet.png") as saved:
    assert saved.format == "PNG" and saved.size == sheet.size
    assert ImageChops.difference(sheet, saved).getbbox() is None
    print("Sheet verified", saved.size)
PY
```

