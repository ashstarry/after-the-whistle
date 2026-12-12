#!/bin/zsh
# Sync the project to its public GitHub repository.
#
#   tools/publish.sh "What changed, in one line"
#
# The public repository has its own short history. This script copies the tracked
# files plus the illustrations into a clean checkout of it, refuses to go on if it
# finds a key, the committer's e-mail address or a local path, then commits and pushes.
# Left out on purpose: app/.env, the Python environment, the map tile cache,
# art/candidates, tasks/_probe and tasks/logs.
set -euo pipefail

REPO="${PUBLISH_REPO:-ashstarry/after-the-whistle}"
MESSAGE="${1:?Give a one-line message}"
SRC="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${PUBLISH_DIR:-${TMPDIR:-/tmp}/after-the-whistle-public}"

if [ ! -d "$OUT/.git" ]; then
  rm -rf "$OUT"
  gh repo clone "$REPO" "$OUT" -- --quiet
fi
cd "$OUT"
git pull --quiet --ff-only

# Start from an empty tree so files deleted in the project disappear here too.
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +

cd "$SRC"
git ls-files -z | rsync -a --from0 --files-from=- . "$OUT"/
rsync -a --exclude .DS_Store app/web/art "$OUT/app/web/"
rsync -a --exclude .DS_Store prototype/art "$OUT/prototype/"
mkdir -p "$OUT/art"
rsync -a --exclude .DS_Store --exclude candidates art/ "$OUT/art/"
cp README.md "$OUT/README.md"
cp app/.env.example "$OUT/app/.env.example"

cd "$OUT"
# The public copy keeps the illustrations and the empty key template.
python3 - <<'EOF'
for path in (".gitignore", "app/.gitignore"):
    lines = open(path).read().splitlines()
    lines = [l for l in lines if l.strip() not in ("art/", "prototype/art/", "app/web/art/", "web/art/")]
    if ".env.*" in lines and "!.env.example" not in lines:
        lines.insert(lines.index(".env.*") + 1, "!.env.example")
    open(path, "w").write("\n".join(lines) + "\n")
EOF

# Refuse to publish anything that looks like a key, a private address or a local path.
EMAIL="$(git -C "$SRC" config user.email || true)"
PATTERN='tvly-[A-Za-z0-9]{8,}|sk-ant-[A-Za-z0-9_-]{8,}|sk-(proj-)?[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}'
PATTERN="$PATTERN|/Users/$(id -un)/"
case "$EMAIL" in *@users.noreply.github.com|"") ;; *) PATTERN="$PATTERN|$(printf '%s' "$EMAIL" | sed 's/[.[\*^$]/\\&/g')" ;; esac
HITS="$(grep -rIlE --exclude-dir=.git "$PATTERN" . || true)"
if [ -n "$HITS" ]; then
  echo "Not published. These files hold a key, a private address or a local path:"
  echo "$HITS"
  exit 1
fi
if find . -path ./.git -prune -o \( -name '.env' -o -name '*.pem' -o -name 'auth.json' \) -print | grep -q .; then
  echo "Not published. A secrets file is in the copy."
  exit 1
fi

git add -A
if git diff --cached --quiet; then
  echo "Nothing new to publish."
  exit 0
fi
OWNER="${REPO%%/*}"
git -c user.name="$OWNER" -c user.email="$OWNER@users.noreply.github.com" commit --quiet -m "$MESSAGE

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"
git push --quiet origin HEAD:main
echo "Published: https://github.com/$REPO ($(git rev-parse --short HEAD), $(git show --stat --format= HEAD | tail -1 | sed 's/^ *//'))"
