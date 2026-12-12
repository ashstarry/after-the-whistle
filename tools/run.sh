#!/bin/sh
set -eu
cd "$(dirname "$0")/../app"
exec .venv/bin/uvicorn server.main:app --host 127.0.0.1 --port 4174
