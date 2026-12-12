#!/bin/zsh
# Double-click to start After the Whistle on this Mac and open it in the browser.
cd "$(dirname "$0")/app" || exit 1
URL="http://localhost:4174/"
# This Mac has "Reduce motion" on, which makes the app open in its calm version.
# The presenter link asks for full motion; Comfort settings can still change it.
SHOW="${URL}?comfort=motion-full#/story"
if curl -s -m 2 -o /dev/null "${URL}api/health"; then
  echo "After the Whistle is already running."; open "$SHOW"; exit 0
fi
# If the folder was moved, the Python environment has to be rebuilt once (needs internet).
if ! .venv/bin/python -c "import fastapi, uvicorn" 2>/dev/null; then
  echo "Setting up (one time)…"
  UV="$(command -v uv || echo /opt/homebrew/bin/uv)"
  "$UV" sync || { echo "Setup failed. Ask Claude to run: cd app && uv sync"; read -r; exit 1; }
fi
[ -f .env ] || echo "Note: app/.env with the two keys is missing; the app will show saved copies only."
( for i in {1..40}; do curl -s -m 1 -o /dev/null "${URL}api/health" && { open "$SHOW"; break; }; sleep 0.5; done ) &
echo "Starting After the Whistle at $URL  (leave this window open; press Control-C to stop)"
exec .venv/bin/python -m uvicorn server.main:app --host 127.0.0.1 --port 4174
