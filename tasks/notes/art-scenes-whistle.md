# Whistle scene candidates

## Picks, first to second

- **hero_a** over hero_b. Dad’s upward glance meets his daughter’s smile, and her hand on his shoulder reads even at thumbnail size. B gives more space to the field.
- **gap_b** over gap_a. The tree frames the pair and the yellow kerb cut leads directly into the crossing toward the tower. A gives a stronger sense of distance.
- **arrive_a** over arrive_b. The full chair, the worker’s stride and the light from the open door make the arrival clear at a glance. B brings the faces closer.

## Choices and review

I used both portrait references for every generation. I kept the daughter’s freckles and swept auburn waves, gathering her hair into the loose bun in the brief. I chose a mustard, cream and navy plaid blanket, brown shoes, and a silver and teal train. The same short-haired worker wears a plain blue vest in both arrival views. The views are fictional illustrations of the trip.

I redid both sidewalk scenes. The first gap_a had extra planting and fencing, a faint mark on the clock and oversized figures. I widened the view, simplified the foreground and cleared the dial. I widened gap_b to shrink the pair, lengthen the visible shadows and keep the crossing beneath the tree in view. Neither stadium nor arrival scene needed a redraw.

I inspected all six at full size and compared them on the sheet. The close views crop the chair and the side angles hide some far-side hardware. Both front casters show clearly in gap_a and arrive_a. The sheet labels sit outside the pictures.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image
folder = Path('art/candidates/scenes/whistle')
sizes = {f'{scene}_{alt}.png': (1536, 1024) for scene in ('hero', 'gap', 'arrive') for alt in 'ab'}
sizes['_sheet.png'] = (1072, 1177)
assert {p.name for p in folder.glob('*.png')} == set(sizes)
for name, size in sizes.items():
    with Image.open(folder / name) as pic:
        assert pic.format == 'PNG' and pic.size == size
        pic.verify()
    print(name, size)
PY
```

The sheet uses two columns of 512 × 341 previews in scene order. All requested files are complete. Selection and installation in the app stay with the lead.
