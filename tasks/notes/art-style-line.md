The cocoa outlines and broad shapes held across all three pictures. Dad’s smile, moustache and green stripe still read at 64 px and 120 px. The offset between ink and fill is subtle.
I chose the second stadium drawing for its full chair and tapering stands, kept the first as hero_b.png and used the selected scene as the train reference. The side view hides the far rear wheel.

Built-in image generation prompts in brief
- Draw the smiling father face-on against peach, with a navy hat, single green stripe, grey moustache and olive collar.
- Draw the pair on the left of a cream page at a high stadium rail, her hand on his shoulder. Pull back to show the whole chair and let the dotted crowd thin out to the right.
- Keep the same characters and blue plaid blanket. Show the daughter pushing Dad toward a warmly lit train at dusk, accompanied by a worker in a plain blue vest.

Verify from the project root

```sh
app/.venv/bin/python -B -c 'from PIL import Image; from pathlib import Path; p=Path("art/candidates/style/line"); sizes={"portrait":(1024,1024),"hero":(1536,1024),"hero_b":(1536,1024),"arrive":(1536,1024),"_sheet":(2304,576)}; images={k:Image.open(p/(k+".png")) for k in sizes}; assert all(im.format=="PNG" and im.size==sizes[k] and im.verify() is None for k,im in images.items()); print("Five PNGs verified")'
open art/candidates/style/line/_sheet.png
```
