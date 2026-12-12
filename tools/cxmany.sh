#!/bin/zsh
# tools/cxmany.sh <name> <name> ...  : run several Codex jobs at once, wait for all
cd "$(dirname "$0")/.." || exit 1
for n in "$@"; do (tools/cx.sh "$n" > "tasks/logs/$n.run" 2>&1; echo "done $n") & sleep 4; done
wait
for n in "$@"; do echo "== $n"; tail -c 400 "tasks/logs/$n.last.txt" 2>/dev/null; echo; done
