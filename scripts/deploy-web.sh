#!/usr/bin/env bash
# Builds the web app and deploys it to https://waiwai.expo.app, then waits until the live site serves it.
#   bash scripts/deploy-web.sh
# Expo Hosting sometimes takes a few minutes to switch production over after "Promoted deployment to
# production". This waits up to 5 minutes for it, promotes once more if it still hasn't switched, and
# says which build is live at the end.
set -euo pipefail
cd "$(dirname "$0")/.."
SITE=https://waiwai.expo.app
BUILD=$(date -u +%m%d-%H%M)
LOG=${TMPDIR:-/tmp}/waiwai-deploy.log

live() { curl -s "$SITE/?nocache=$RANDOM$RANDOM" | grep -o '__common-[^"]*\.js' | head -1 || true; }
promote() { EXPO_TOKEN=${EXPO_TOKEN:-proxy-injected} npx -y eas-cli@latest deploy --prod --non-interactive >> "$LOG" 2>&1; }
wait_for() { # $1 = bundle to wait for, $2 = seconds
  local end=$((SECONDS + $2))
  while [ $SECONDS -lt $end ]; do
    [ "$(live)" = "$1" ] && return 0
    sleep 10
  done
  return 1
}

echo "Building $BUILD…"
rm -rf dist
EXPO_PUBLIC_BUILD=$BUILD npx expo export -p web > "$LOG" 2>&1
WANT=$(grep -o '__common-[^"]*\.js' dist/index.html | head -1)
echo "Deploying…"
promote
start=$SECONDS
if wait_for "$WANT" 300; then
  echo "Live: build $BUILD ($((SECONDS - start))s after promoting)"
  exit 0
fi
echo "Still serving $(live) after 5 minutes; promoting again…"
promote
if wait_for "$WANT" 300; then
  echo "Live: build $BUILD (after a second promote)"
else
  echo "NOT live yet: the site serves $(live), expected $WANT. See $LOG" >&2
  exit 1
fi
