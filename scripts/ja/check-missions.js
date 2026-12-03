const ROOT = require('path').resolve(__dirname, '../..'); process.chdir(ROOT);
require(ROOT + '/scripts/lib/load-ts.js');
const { MISSIONS } = require(ROOT + '/src/features/world/data/missions');
const V = require(ROOT + '/src/features/world/engine/validateMission.ts');
const fn = Object.values(V).find((f) => typeof f === 'function');
let n = 0;
for (const m of MISSIONS) { const p = fn.length === 1 ? fn(m) : fn(m, MISSIONS); const list = Array.isArray(p) ? p : []; n += list.length; if (list.length) console.log(m.id, list); }
console.log(MISSIONS.length, 'missions,', n, 'problems');
