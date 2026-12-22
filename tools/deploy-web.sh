#!/usr/bin/env bash
# Builds the Flutter web app and deploys HEAD plus the build to diplomate-web.
# The build goes into a throwaway commit, so it never lands on a branch here.
set -euo pipefail
cd "$(dirname "$0")/.."
APP=diplomate-web
REMOTE="https://git.heroku.com/$APP.git"
if [ -n "$(git status --porcelain app server package.json Procfile)" ]; then
  echo "Commit your app/server changes first: this deploys HEAD." >&2
  exit 1
fi
CLIENT_ID="$(heroku config:get GOOGLE_WEB_CLIENT_ID -a "$APP" </dev/null)"
: "${CLIENT_ID:?GOOGLE_WEB_CLIENT_ID is not set on $APP}"

# API_BASE_URL stays unset: the browser calls the API on its own origin.
(cd app && flutter build web --release --no-web-resources-cdn --no-wasm-dry-run \
  --dart-define=GOOGLE_SERVER_CLIENT_ID="$CLIENT_ID")

GIT_INDEX_FILE="$(mktemp -d)/index"
export GIT_INDEX_FILE
git read-tree HEAD
git add -f app/build/web
tree="$(git write-tree)"
unset GIT_INDEX_FILE

# Build on the last deploy, so every push is a normal fast-forward.
parents=(-p HEAD)
if git fetch -q "$REMOTE" main 2>/dev/null; then parents=(-p FETCH_HEAD -p HEAD); fi
commit="$(git commit-tree "$tree" "${parents[@]}" -m "Deploy web build")"
git push "$REMOTE" "$commit:refs/heads/main"
