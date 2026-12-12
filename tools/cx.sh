#!/bin/zsh
# Run one Codex job from a task file. Usage: tools/cx.sh <name>   (reads tasks/<name>.md)
# Blocks until the job ends; start it as a background shell.
cd "$(dirname "$0")/.." || exit 1
name="$1"; [ -f "tasks/$name.md" ] || { echo "no tasks/$name.md"; exit 2; }
export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH"
CODEX="/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex"
"$CODEX" exec --skip-git-repo-check -s workspace-write -m gpt-6.3-astra -c model_reasoning_effort=high \
  -o "tasks/logs/$name.last.txt" \
  "You are a builder on a team. Your task is in tasks/$name.md in this folder. Read it fully and do exactly that. Do not ask questions: choose, and note the choice in your notes file. Write only the files the task lets you write." \
  < /dev/null > "tasks/logs/$name.log" 2>&1
code=$?
echo "== $name finished, exit $code =="
tail -c 1500 "tasks/logs/$name.last.txt" 2>/dev/null
