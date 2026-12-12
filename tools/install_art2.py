"""tools/install_art2.py <id> [name=variant ...]  -> app/web/art/<id>/{portrait,hero,gap,arrive}.jpg from art/candidates/v2/<id>/.
Backs up the pictures it replaces to art/installed-v1/<id>/ once. Example: tools/install_art2.py ferry gap=b"""
import sys, os, shutil
from PIL import Image
cid = sys.argv[1]
picks = dict(a.split("=") for a in sys.argv[2:])
dst = f"app/web/art/{cid}"; bak = f"art/installed-v1/{cid}"
if not os.path.isdir(bak):
    os.makedirs(os.path.dirname(bak), exist_ok=True); shutil.copytree(dst, bak)
for name in ("portrait", "hero", "gap", "arrive"):
    v = picks.get(name, "")
    src = f"art/candidates/v2/{cid}/{name}{'_' + v if v else ''}.png"
    if not os.path.exists(src): print("MISSING", src); continue
    im = Image.open(src).convert("RGB")
    w = 512 if name == "portrait" else 1400
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f"{dst}/{name}.jpg", quality=88)
    print("installed", src)
