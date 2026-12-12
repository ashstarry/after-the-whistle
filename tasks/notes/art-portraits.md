# Portrait review

[Small circles](../../art/candidates/portraits/_sheet_small.png) · [Large squares](../../art/candidates/portraits/_sheet_large.png)

All 30 fictional portraits are 1024 × 1024 RGB PNGs in `art/candidates/portraits/`. I made them with built-in image generation using the two look-b paintings for light and brushwork. I used Pillow for export sizing, background colour calibration and both sheets. The painted grain varies slightly around each target swatch.

## Picks

Ranked from strongest to weakest at map size. The letters are filename suffixes. Keep the same letter for Dad alone and with his daughter. I prefer **a** for both because they match the original station painting most closely.

| Trip | Ranking | Reason |
| --- | --- | --- |
| whistle | a, b, c | The white beard and navy scarf frame Dad's smile in a. The moustache stands out in b, while the rust scarf draws the eye in c. |
| whistle-duo | a, c, b | The bun and white beard in a separate both faces at 48 px. The tilted heads in c feel close, while b leaves less room at the sides. |
| encore | b, a, c | The dark round frames in b stay distinct against short silver hair. The curls in a take more space and the lighter frames in c fade. |
| market | c, a, b | The yellow hat against teal in c is easiest to spot. The yellow coat in a reads well, while the fine curls in b draw attention from her eyes. |
| ferry | a, c, b | The dark glasses and silver beard in a frame a bright smile and set off the dog. The olive cap in c works well, while the beard in b blends with the dog. |
| airport | a, c, b | The straight fringe, ivory headphones and red jacket in a stay clear. The lilac headphones in c show better than the dark blue pair in b. |
| show | a, c, b | The burgundy bow tie in a holds its shape under the smile. The dark tie in c is crisp, while the two patches of silver hair in b nearly merge. |
| dimsum | a, c, b | The navy cap and red vest in a frame a broad laugh. The red cap in c pops, while the tan cap in b has less contrast against yellow. |
| clinic | b, a, c | The open smile and soft silver curls in b read immediately. The quiet expression in a works well up close and the frames in c draw attention first. |
| helper | a, c, b | The plum headscarf in a makes the smile easy to find. The teal turban in c has a strong silhouette, while less blue vest shows in b. |

## Review and revisions

I inspected both sheets before and after revisions. Each strip on the large sheet labels a 256 px square. Each small pair shows 64 px on the left and 48 px on the right. Both diameters include the 4 px white ring. The portraits use the full square with a centred circular mask. The ring leaves 56 px and 40 px for the art. For the duo I centred the two faces together so both sets of eyes and both smiles stay inside the circle.

- Regenerated all three ferry portraits to move the dog's eyes and muzzle above the lower curve of the ring.
- Regenerated all three show portraits to bring the wife's silver hair into the circular crop. Her shoulder is easiest to see in the square.
- Replaced clinic_c because it looked too much like clinic_a at map size. Short silver twists and dark glasses distinguish the new choice.
- Reposed whistle_c to separate its angle from whistle_a. Repainted the hat stripe across all six solo and duo portraits because the initial green looked yellow at small sizes. Adjusted whistle_a's gaze toward the viewer.

All portrait work is complete. The workspace ignores `art/` in Git, so the candidates and sheets are local files. App selection and installation stay with the lead.

## Verification

Run from the workspace root. This reads the PNGs and compares the square previews and centres of both circle sizes with the matching originals.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
from hashlib import sha256
root = Path("art/candidates/portraits")
ids = "whistle whistle-duo encore market ferry airport show dimsum clinic helper".split()
names = [f"{key}_{v}.png" for key in ids for v in "abc"]
assert {p.name for p in root.glob("*.png")} == set(names + ["_sheet_large.png", "_sheet_small.png"])
large = Image.open(root / "_sheet_large.png")
small = Image.open(root / "_sheet_small.png")
assert large.size == (1624, 1536) and small.size == (1120, 576)
seen = set()
for n, name in enumerate(names):
    with Image.open(root / name) as im:
        assert im.format == "PNG" and im.size == (1024, 1024) and im.mode == "RGB", name
        seen.add(sha256(im.tobytes()).digest())
        row, col = divmod(n, 6)
        x, y = 16 + col*264 + (col//3)*16, 16 + row*304
        tile = large.crop((x, y, x+256, y+256))
        assert ImageChops.difference(tile, im.resize((256,256), Image.Resampling.LANCZOS)).getbbox() is None, name
        cx, cy = 104 + col*176 + (col//3)*32, 48 + row*112
        for mid, size in ((cx-30,64), (cx+38,48)):
            assert min(small.getpixel((mid,cy-size//2+2))) >= 250, name
            patch = small.crop((mid-10,cy-10,mid+10,cy+10))
            r = (size-8)//2
            expected = im.resize((2*r,2*r),Image.Resampling.LANCZOS).crop((r-10,r-10,r+10,r+10))
            assert max(ImageStat.Stat(ImageChops.difference(patch,expected)).mean) < 2, name
assert len(seen) == 30
print("Verified 30 unique portraits, 30 square previews and 60 ringed previews.")
PY
```
