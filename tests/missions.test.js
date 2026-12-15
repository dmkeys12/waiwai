// World missions tied to a lesson must only use words taught by that lesson (see scripts/check-missions.js)
const { test } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

for (const lang of ['yue', 'ja']) {
  test(`${lang} missions only use words their lesson has taught`, () => {
    const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'check-missions.js'), '--lang', lang], { encoding: 'utf8' });
    assert.strictEqual(r.status, 0, r.stdout.split('\n').filter((l) => l.startsWith('✗')).join('\n'));
  });
}
