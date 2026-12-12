#!/bin/zsh
# usage: video/tasks/cx.sh J1-cards   (run from the project root)
job="$1"
export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:/opt/homebrew/bin:$PATH"
exec "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex" exec --skip-git-repo-check -s workspace-write \
  -m gpt-6.3-astra -c model_reasoning_effort=xhigh -o "video/tasks/$job.result.md" \
  "Do the task described in video/tasks/$job.md. Read video/CONTRACT.md first. Use subagents in parallel where the task has independent parts. Do not ask questions; choose and note your choices in the final message." \
  > "video/tasks/$job.log" 2>&1 < /dev/null
