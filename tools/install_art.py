"""tools/install_art.py <id> hero=a gap=a arrive=a  -> app/web/art/<id>/{hero,gap,arrive}.jpg (1400 px wide)"""
import sys, os
from PIL import Image
cid = sys.argv[1]
os.makedirs(f"app/web/art/{cid}", exist_ok=True)
for arg in sys.argv[2:]:
    scene, pick = arg.split("=")
    src = f"art/candidates/scenes/{cid}/{scene}_{pick}.png"
    im = Image.open(src).convert("RGB")
    w = 1400; im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f"app/web/art/{cid}/{scene}.jpg", quality=86)
    print("installed", src)
