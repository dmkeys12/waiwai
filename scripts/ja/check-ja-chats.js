const ROOT = require('path').resolve(__dirname, '../..'); process.chdir(ROOT);
require(ROOT + '/scripts/lib/load-ts.js');
const L = require(ROOT + '/src/languages'); L.setLanguage('ja');
const { CONVERSATIONS } = require(ROOT + '/src/features/chat/data');
const { validateConversation } = require(ROOT + '/src/features/chat/engine/validateConversation.ts');
const { segmentLine } = require(ROOT + '/src/content/segment.ts');
const { furigana } = require(ROOT + '/src/content/furigana.ts');
const unknown = new Set();
for (const c of CONVERSATIONS) {
  console.log(c.id, c.kind ?? 'chat', validateConversation(c));
  for (const n of Object.values(c.nodes)) for (const l of [...n.messages, ...(n.replies ?? [])]) {
    for (const s of segmentLine(l.target, l.roman)) if (!s.punct && !s.info) unknown.add(s.text + ' in ' + l.target);
    if (process.argv[2]) console.log('  ', l.target, furigana(l.target, l.roman).filter((p) => p.reading).map((p) => p.text + '(' + p.reading + ')').join(' '));
  }
}
console.log('unexplained:', [...unknown]);
console.log('answer:', L.lang().content.calls.answer.target);
