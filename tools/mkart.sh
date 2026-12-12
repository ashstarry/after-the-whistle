#!/bin/zsh
# tools/mkart.sh <id> <portrait path> "<extra>"
cd "$(dirname "$0")/.." || exit 1
python3 - "$1" "$2" "$3" <<'PY'
import sys
i,p,x=sys.argv[1:4]
t=open("tasks/art-scenes-template.md").read().replace("__ID__",i).replace("__PORTRAIT__",p).replace("__EXTRA__",x)
open(f"tasks/art-scenes-{i}.md","w").write(t); print("wrote",i)
PY
