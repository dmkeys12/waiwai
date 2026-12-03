const ROOT = require('path').resolve(__dirname, '../..'); process.chdir(ROOT);
require(ROOT + '/scripts/lib/load-ts.js');
const L = require(ROOT + '/src/languages'); L.setLanguage('ja');
const C = require(ROOT + '/src/content');
console.log('content problems:', C.validateContent());
const { MISSIONS } = require(ROOT + '/src/features/world/data/missions');
const { validateMission } = require(ROOT + '/src/features/world/engine/validateMission.ts');
const { segmentLine } = require(ROOT + '/src/content/segment.ts');
const { furigana } = require(ROOT + '/src/content/furigana.ts');
const unknown = new Set();
for (const m of MISSIONS) {
  console.log(m.id, validateMission(m));
  for (const n of Object.values(m.nodes)) for (const l of [n.line, ...(n.choices ?? [])].filter(Boolean)) {
    for (const s of segmentLine(l.target, l.roman)) if (!s.punct && !s.info) unknown.add(s.text);
    const f = furigana(l.target, l.roman).filter((p) => p.reading).map((p) => p.text + '(' + p.reading + ')').join(' ');
    if (process.argv[2]) console.log('  ', l.target, f);
  }
}
console.log('unexplained:', [...unknown]);
