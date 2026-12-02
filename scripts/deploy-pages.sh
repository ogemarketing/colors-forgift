#!/usr/bin/env bash
# Publish the site to GitHub Pages.
#
# https://ogemarketing.github.io/colors-forgift/ is served from the `gh-pages`
# branch (Settings -> Pages -> Deploy from a branch). Pages does not follow
# Lovable publishes, so run this after any site change:
#
#   GITHUB_TOKEN=... ./scripts/deploy-pages.sh
#
# The branch holds generated output only, so it is rebuilt from scratch and
# force-pushed each time. Never force-push `main`.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REPO="https://github.com/ogemarketing/colors-forgift.git"
BRANCH="gh-pages"
BASE="/colors-forgift/"

: "${GITHUB_TOKEN:?set GITHUB_TOKEN to a token with contents:write on $REPO}"

cd "$ROOT"

echo "==> building static site for $BASE"
rm -rf dist
PAGES_BASE="$BASE" npx vite build

# Pages serves 404.html for unknown paths; the app then routes on the client.
cp dist/client/index.html dist/client/404.html
# Keep Jekyll away from the asset folders.
touch dist/client/.nojekyll

echo "==> publishing to $BRANCH"
TMP="$(mktemp -d)"
cp -a dist/client/. "$TMP"/
cd "$TMP"
git init -q -b "$BRANCH"
git add -A
git -c user.email=deploy@colors.local -c user.name="Colors deploy" \
  commit -q -m "Static build for GitHub Pages"
git push --quiet --force "https://x-access-token:${GITHUB_TOKEN}@${REPO#https://}" "$BRANCH"
cd "$ROOT"
rm -rf "$TMP"
echo "==> done: https://ogemarketing.github.io/colors-forgift/"
