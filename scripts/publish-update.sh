#!/usr/bin/env bash
# Publish the current app code to installed phone apps (EAS Update, "preview" channel).
# Phones pick it up the next time WaiWai is opened with internet, and offer a restart.
# Exports into a temp folder so the website's dist/ is never touched.
#   bash scripts/publish-update.sh ["message"]
# Only reaches builds with the same native fingerprint: after adding a native library,
# build a new APK first (eas build -p android --profile preview).
set -euo pipefail
cd "$(dirname "$0")/.."

MSG=${1:-$(git log -1 --format=%s)}
OUT=$(mktemp -d)
trap 'rm -r "$OUT"; rm -f "$OUT.log"' EXIT

echo "Bundling the Android update…"
npx expo export -p android --output-dir "$OUT" --dump-assetmap > "$OUT.log" 2>&1 || { tail -20 "$OUT.log"; exit 1; }
echo "Publishing to the preview channel…"
EXPO_TOKEN=${EXPO_TOKEN:-proxy-injected} npx -y eas-cli@latest update \
  --channel preview --platform android --environment preview \
  --input-dir "$OUT" --skip-bundler --message "$MSG" --non-interactive
