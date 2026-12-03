const path = require('path');
const ROOT = require('path').resolve(__dirname, '../..'); process.chdir(ROOT);
require(ROOT + '/scripts/lib/load-ts.js');
const L = require(ROOT + '/src/languages');
L.setLanguage('ja');
const C = require(ROOT + '/src/content');
console.log('problems:', C.validateContent());
const { furigana, readingOf } = require(ROOT + '/src/content/furigana');
for (const s of C.lang ? [] : []) ;
for (const w of L.lang().content.sentences) { const it = C.sentenceItem(w); console.log(it.target, '|', it.roman, '|', JSON.stringify(furigana(it.target, it.roman))); }
for (const l of C.introduction({ name: '', countryId: 'korea', placeId: 'tokyo', jobId: 'student' })) console.log(l.target, JSON.stringify(furigana(l.target, l.roman)), readingOf(l.target));
console.log(readingOf('お願いします'), readingOf('おねがいします'));
console.log(require(ROOT + '/src/features/world/data/world').CHARACTERS.ling.targetName);
L.setLanguage('yue'); console.log('yue problems:', C.validateContent().length, require(ROOT + '/src/features/world/data/world').CHARACTERS.ling.targetName);
