#!/usr/bin/env bash
# Builds the web app and deploys it to https://waiwai.expo.app, then waits until the live site serves it.
#   bash scripts/deploy-web.sh
# Expo Hosting sometimes takes a few minutes to switch production over after "Promoted deployment to
# production". This waits up to 5 minutes for it, promotes once more if it still hasn't switched, and
# says which build is live at the end.
#
# Every 10th deploy it first plays a quick sample of the app through in a browser in both languages
# (scripts/play-through.js --quick, a few minutes) and stops if anything fails. The count is kept in .deploy-count
# (not in git). PLAY_THROUGH=1 plays it through this time; SKIP_PLAY_THROUGH=1 never does.
set -euo pipefail
cd "$(dirname "$0")/.."
SITE=https://waiwai.expo.app
BUILD=$(date -u +%m%d-%H%M)
LOG=${TMPDIR:-/tmp}/waiwai-deploy.log

live() { curl -s "$SITE/?nocache=$RANDOM$RANDOM" | grep -o '__common-[^"]*\.js' | head -1 || true; }
# Expo's hosting is sometimes "temporarily overloaded": try up to 3 times, a minute apart
promote() {
  local i
  for i in 1 2 3; do
    EXPO_TOKEN=${EXPO_TOKEN:-proxy-injected} npx -y eas-cli@latest deploy --prod --non-interactive >> "$LOG" 2>&1 && return 0
    echo "Upload failed (try $i of 3)…"
    sleep 60
  done
  return 1
}
wait_for() { # $1 = bundle to wait for, $2 = seconds
  local end=$((SECONDS + $2))
  while [ $SECONDS -lt $end ]; do
    [ "$(live)" = "$1" ] && return 0
    sleep 10
  done
  return 1
}

COUNT=$(( $(cat .deploy-count 2>/dev/null || echo 0) + 1 ))
if [ "${SKIP_PLAY_THROUGH:-}" != 1 ] && { [ "${PLAY_THROUGH:-}" = 1 ] || [ "$COUNT" -ge 10 ]; }; then
  echo "Playing through…"
  PORT=8090
  PT=${TMPDIR:-/tmp}/waiwai-play-through
  stop_dev() { pkill -f "expo start --web --port $PORT" 2>/dev/null || true; }
  stop_dev
  CI=1 npx expo start --web --port $PORT > "$PT-dev.log" 2>&1 &
  trap stop_dev EXIT
  for _ in $(seq 60); do curl -sf -o /dev/null "http://localhost:$PORT" && break; sleep 2; done
  ok=1
  pids=()
  for l in yue ja; do
    node scripts/play-through.js --quick --workers 3 --base "http://localhost:$PORT" --lang $l > "$PT-$l.log" 2>&1 &
    pids+=($!)
  done
  for pid in "${pids[@]}"; do wait "$pid" || ok=0; done
  stop_dev
  for l in yue ja; do grep -E "^(✗|    |[0-9]+ of)" "$PT-$l.log" || true; done
  if [ $ok != 1 ]; then
    echo "Play-through failed: not deploying (logs: $PT-yue.log, $PT-ja.log)" >&2
    exit 1
  fi
  COUNT=0
else
  echo "Skipping the play-through (deploy $COUNT of 10 since the last one; PLAY_THROUGH=1 to run it)"
fi
echo "$COUNT" > .deploy-count

# the same code to installed phone apps (EAS Update); a failure here doesn't fail the deploy
app_update() {
  if [ "${SKIP_APP_UPDATE:-}" = 1 ]; then echo "Skipping the phone app update"; return; fi
  bash scripts/publish-update.sh "Website build $BUILD: $(git log -1 --format=%s)" 2>&1 | tail -6 || echo "Phone app update failed (website is live)"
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
  app_update
  exit 0
fi
echo "Still serving $(live) after 5 minutes; promoting again…"
promote
if wait_for "$WANT" 300; then
  echo "Live: build $BUILD (after a second promote)"
  app_update
else
  echo "NOT live yet: the site serves $(live), expected $WANT. See $LOG" >&2
  exit 1
fi
