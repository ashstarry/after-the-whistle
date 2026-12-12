# Mai and the twins | Market scene candidates

## Picks in order of preference

- **Hero — hero_b over hero_a.** The wider view keeps Mai’s bun, both smiles and the stroller bar in frame, while A crops closer to the faces.
- **Gap — gap_b over gap_a.** The crossing leads from the two hats to the cyclist and pier entrance, with quieter pavement on the right. A gives the bay more space.
- **Arrive — arrive_b over arrive_a.** B shows both upturned profiles, Mai watching them and two mittens waving back, with open blue water on the right. A brings Santa closer.

## Choices and review

I used the approved Mai portrait in every generation and added hero_a as a family reference for the remaining paintings. Mai wears the coral raincoat with the hood down. I paired the portrait’s blue knit hat with mustard and matched each child’s coat and mittens to their hat. The blue twin sits on the stroller’s right as seen from behind, so blue appears on the viewer’s left in the market. The B set keeps Mai on the left and the quieter area on the right. The waterfront is a simplified illustration of the crossing, bike path, promenade and pier.

I inspected all six at full size for likeness, hands, faces, stroller structure, clutter and stray writing, then checked the labelled sheet at 512 px per picture. Only the sheet has labels.

## Redos

- Repainted gap_a and gap_b from higher up to fill the foreground with the crossing and bring the pier entrance onto the promenade. The original B cyclist also appeared off the bike path.
- Repainted arrive_b so Mai looks down at the twins instead of up at Santa.
- Kept both first market paintings and the first arrive_a.

## Verification

Run from the project root to check the six PNGs and compare each with its labelled tile in `art/candidates/scenes/market/_sheet.png`.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops
p = Path("art/candidates/scenes/market")
with Image.open(p / "_sheet.png") as sheet:
    assert sheet.format == "PNG" and sheet.size == (1072, 1175)
    for row, scene in enumerate(("hero", "gap", "arrive")):
        for col, v in enumerate(("a", "b")):
            name = f"{scene}_{v}.png"
            with Image.open(p / name) as im:
                assert im.format == "PNG" and im.size == (1536, 1024)
                tile = im.convert("RGB").resize((512, 341), Image.Resampling.LANCZOS)
                x, y = 16 + 528*col, 46 + 386*row
                assert not ImageChops.difference(tile, sheet.crop((x, y, x+512, y+341))).getbbox()
                print(name, "OK")
PY
```

All candidate work is complete. Selection and installation in the app remain with the lead.
