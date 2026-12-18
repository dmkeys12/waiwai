// Adds to app.json what the phone app's over-the-air updates need (see scripts/publish-update.sh).
const fs = require('fs');
const path = require('path');

module.exports = ({ config }) => {
  // The APK build this code runs on: its runtime is the native fingerprint at build time
  // (scripts/build-apk.sh), so an update only reaches APKs with the same native code.
  const apk = JSON.parse(fs.readFileSync(path.join(__dirname, 'apk-build.json'), 'utf8'));
  const updates = { ...config.updates };
  // While publishing an update: only the files changed since that APK go in it; the rest are already on the phone.
  const list = process.env.WAIWAI_UPDATE_ASSETS;
  if (list) {
    const files = JSON.parse(fs.readFileSync(list, 'utf8'));
    updates.assetPatternsToBeBundled = files.length ? files : ['assets/no-changed-files'];
  }
  return { ...config, runtimeVersion: apk.runtime, updates };
};
