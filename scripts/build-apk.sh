#!/usr/bin/env bash
# Build a new Android APK (EAS, preview profile) and record which native code and files it holds,
# so scripts/publish-update.sh can send later changes to it over the air.
#   bash scripts/build-apk.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -n "$(git status --porcelain)" ]; then echo "Commit your changes first: the APK is built from the last commit." >&2; exit 1; fi
FP=$(npx @expo/fingerprint fingerprint:generate --platform android | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).hash.slice(0,16)))')
printf '{\n  "runtime": "%s",\n  "commit": "%s"\n}\n' "$FP" "$(git rev-parse HEAD)" > apk-build.json
git add apk-build.json
git commit -q -m "APK build: runtime $FP" || true
git push -q -u origin "$(git branch --show-current)"
EXPO_TOKEN=${EXPO_TOKEN:-proxy-injected} npx -y eas-cli@latest build -p android --profile preview --non-interactive --no-wait
