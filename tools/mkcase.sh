#!/bin/zsh
# tools/mkcase.sh <id> "<lead notes>"  -> writes tasks/case-<id>.md from the template
cd "$(dirname "$0")/.." || exit 1
python3 - "$1" "$2" <<'PY'
import sys
i, notes = sys.argv[1], sys.argv[2]
t = open("tasks/case-template.md").read().replace("__ID__", i).replace("__NOTES__", notes)
t += "\nIf `app/data/cases/whistle/case.json` or `tools/check_case.py` is not finished yet (another builder is writing them), start with the geometry and wait for them (check every 60 s, up to 15 minutes).\n"
open(f"tasks/case-{i}.md", "w").write(t)
print("wrote", f"tasks/case-{i}.md")
PY
