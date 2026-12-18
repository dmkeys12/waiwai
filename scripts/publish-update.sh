#!/usr/bin/env bash
# Send the current app code to installed phone apps (EAS Update, "preview" channel).
# Phones download it the next time WaiWai is opened with internet, and offer a restart.
# Only files changed since the APK was built are sent (EAS allows 1000 per update);
# the rest are already in the APK. Exports into a temp folder: the website's dist/ is not touched.
#   bash scripts/publish-update.sh ["message"]
set -euo pipefail
cd "$(dirname "$0")/.."

RUNTIME=$(node -p 'require("./apk-build.json").runtime')
BASE=$(node -p 'require("./apk-build.json").commit')
NOW=$(npx @expo/fingerprint fingerprint:generate --platform android | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).hash.slice(0,16)))')
if [ "$NOW" != "$RUNTIME" ]; then
  echo "The native side changed since the last APK ($RUNTIME → $NOW): build a new one with scripts/build-apk.sh" >&2
  exit 1
fi

MSG=${1:-$(git log -1 --format=%s)}
OUT=$(mktemp -d)
trap 'rm -r "$OUT"; rm -f "$OUT.log" "$OUT.json"' EXIT
{ git diff --name-only "$BASE" -- assets; git ls-files --others --exclude-standard assets; } | sort -u \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.stringify(s.split("\n").filter(Boolean))))' > "$OUT.json"
N=$(node -p "require('$OUT.json').length")
echo "$N files changed since the APK"
if [ "$N" -gt 900 ]; then echo "Too many changed files for one update: build a new APK with scripts/build-apk.sh" >&2; exit 1; fi

echo "Bundling the Android update…"
WAIWAI_UPDATE_ASSETS="$OUT.json" npx expo export -p android --output-dir "$OUT" --dump-assetmap > "$OUT.log" 2>&1 || { tail -20 "$OUT.log"; exit 1; }
echo "Publishing to the preview channel…"
WAIWAI_UPDATE_ASSETS="$OUT.json" EXPO_TOKEN=${EXPO_TOKEN:-proxy-injected} npx -y eas-cli@latest update \
  --channel preview --platform android --environment preview \
  --input-dir "$OUT" --skip-bundler --message "$MSG" --non-interactive
