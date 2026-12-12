# Grandpa and the hotel rooms

Six scene candidates and the labelled comparison sheet are in `art/candidates/scenes/dimsum/`. Each row pairs A on the left with B on the right.

## Picks in order of preference

- **Hero** — `hero_b.png` over `hero_a.png`. The boy and Grandpa catch each other’s eye, and the pointing finger and joined hands still read at thumbnail size. A shows the entire cane and more of the plaza.
- **Gap** — `gap_a.png` over `gap_b.png`. Looking uphill with the family makes the climb feel longer and keeps the park steps separate from their path. B shows the crossing more clearly.
- **Arrive** — `arrive_a.png` over `arrive_b.png`. The boy is still peering into the room as his sister turns to Grandpa, and the single bed fits neatly in the doorway. B gives interface text more space on the wall.

## Choices and prompt set

I used built-in image generation with the approved `dimsum_a.png` portrait and both Look B paintings attached on every pass. I used the first hero as the family reference for the other compositions. I chose an older sister with bangs, a ponytail, teal coat and tan boots. Her younger brother wears a golden yellow jacket and navy sneakers. Grandpa carries the crook-handled wooden cane in his right hand. The guide has stepped out of view after opening the door. The architecture and furnishings are illustrative.

| Scene | A | B |
| --- | --- | --- |
| King Street exit | Full-length family on the right, grandson pointing up the street, Grandpa looking the same way, older child holding his hand, wet plaza catching late sun | Move in to child height, turn Grandpa toward his grandson, soften the distant buildings |
| S King Street | Wide rear view beside the lowered kerb, figures small against the rising pavement, pavilion on the opposite brick plaza below the steps | Widen a profile view beside a teal awning, show the crossing and leave open sky and reflected light on the left |
| Freeman Hotel | Look from the hall through the narrow door toward the iron bed, blue quilt and window, with the children at different stages of turning | Look back from the room toward the whole family framed by the door, with window light across the plain wall |

## Redos and review

- Repainted gap A at a wider scale after the first version put the pavilion above the steps and the cane in the other hand. Removed a misplaced Space Needle and a branch growing out of a building in the next pass.
- Widened gap B to make the family small beside the shop windows.
- Repainted the handle in arrive B to remove an extra branch in the wooden crook.
- Both hero candidates and arrive A passed on their first render. I inspected the six final paintings at full size for likeness, clothing, faces, hands, cane, stray writing, logos and clutter. I also checked the labelled sheet visually.

## Verification

Run from the project root. This checks every PNG and compares each 512-pixel-wide sheet image with its source.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops
folder = Path('art/candidates/scenes/dimsum')
names = [f'{scene}_{v}.png' for scene in ('hero','gap','arrive') for v in 'ab']
assert {p.name for p in folder.glob('*.png')} == set(names + ['_sheet.png'])
with Image.open(folder/'_sheet.png') as sheet:
    assert sheet.format == 'PNG' and sheet.size == (1084,1225)
    sheet.load()
    for i, name in enumerate(names):
        with Image.open(folder/name) as pic:
            pic.load()
            assert pic.format == 'PNG' and pic.size == (1536,1024)
            tile = pic.convert('RGB').resize((512,341), Image.Resampling.LANCZOS)
            x, y = 20 + (i%2)*532, 58 + (i//2)*402
            assert ImageChops.difference(tile, sheet.crop((x,y,x+512,y+341))).getbbox() is None
            print(name, 'OK')
print('Sheet OK')
PY
```

All requested files are complete. No changes needed from other owners.
