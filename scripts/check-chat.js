/**
 * Checks and tests the Chat conversations and engine from the command line:
 *   node scripts/check-chat.js
 * Compiles src/features/chat with the project's TypeScript into a temp folder, validates every
 * conversation, plays every possible route through each one, and runs the engine tests below.
 * Exits with code 1 if anything fails.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const ts = require('typescript');

const chatDir = path.join(__dirname, '..', 'src', 'features', 'chat');
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'waiwai-chat-'));

function compileDir(dir, rel = '') {
  for (const entry of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = path.join(rel, entry.name);
    if (entry.isDirectory()) compileDir(dir, r);
    else if (entry.name.endsWith('.ts')) {
      const { outputText } = ts.transpileModule(fs.readFileSync(path.join(dir, r), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
      });
      const out = path.join(outDir, r.replace(/\.ts$/, '.js'));
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, outputText);
    }
  }
}
compileDir(chatDir);

const { CONVERSATIONS: RAW, PREVIEWS } = require(path.join(outDir, 'data', 'index.js'));
const { personalise, EXAMPLE_SLOTS } = require(path.join(outDir, 'engine', 'personalise.js'));
// conversations can use the learner's details ({name}, {country}…); check them as the app's defaults fill them in
const CONVERSATIONS = RAW.map((c) => personalise(c, EXAMPLE_SLOTS));
const engine = require(path.join(outDir, 'engine', 'chatEngine.js'));
const { validateConversation } = require(path.join(outDir, 'engine', 'validateConversation.js'));
const { starsFor } = require(path.join(outDir, 'engine', 'scoring.js'));

const failures = [];
let passed = 0;
function check(name, ok, detail = '') {
  if (ok) passed++;
  else failures.push(`${name}${detail ? `: ${detail}` : ''}`);
}

// 1. every conversation is valid, and ids are unique
const ids = [...CONVERSATIONS, ...PREVIEWS].map((c) => c.id);
check('conversation ids are unique', new Set(ids).size === ids.length);
for (const conv of CONVERSATIONS) {
  const problems = validateConversation(conv);
  check(`${conv.id} is valid`, problems.length === 0, '\n    ' + problems.join('\n    '));
}

// 2. play every route through each conversation (trying each wrong reply first, as a learner might)
let routes = 0;
for (const conv of CONVERSATIONS) {
  if (validateConversation(conv).length) continue;
  const explore = (session, depth) => {
    if (depth > 60) return check(`${conv.id} ends`, false, 'route too long');
    if (session.status === 'completed') {
      routes++;
      check(`${conv.id} route ends on a completion node`, conv.nodes[session.nodeId].type === 'completion');
      check(`${conv.id} route has no duplicate bubbles`, new Set(session.turns.map((t) => t.seq)).size === session.turns.length);
      return;
    }
    const replies = engine.currentReplies(conv, session);
    check(`${conv.id}/${session.nodeId} offers replies`, replies.length > 0);
    let s = session;
    for (const wrong of replies.filter((r) => !r.valid)) {
      const res = engine.chooseReply(conv, s, wrong.id);
      check(`${conv.id}/${wrong.id} is marked wrong`, res.kind === 'wrong' && !!res.feedback);
      check(`${conv.id}/${wrong.id} doesn't move on`, res.session.nodeId === s.nodeId && res.session.turns.length === s.turns.length);
      s = res.session;
    }
    for (const r of replies.filter((x) => x.valid)) {
      const res = engine.chooseReply(conv, s, r.id);
      check(`${conv.id}/${r.id} moves on`, res.kind === 'advanced');
      if (res.kind === 'advanced') explore(res.session, depth + 1);
    }
  };
  explore(engine.startSession(conv, 'guided'), 0);
}
check('every conversation has at least two routes', routes >= CONVERSATIONS.length * 2, `${routes} routes`);

// 3. engine rules, on a small hand-made conversation
const line = (c) => ({ cantonese: c, jyutping: 'hou2', english: 'x' });
const tiny = {
  id: 'tiny',
  title: 'Tiny',
  description: 'd',
  scenario: 's',
  difficulty: 'beginner_plus',
  characterId: 'kit',
  estimatedMinutes: 1,
  contentVersion: 1,
  learningObjectives: [],
  keyPhrases: [],
  startNodeId: 'q',
  review: 'draft',
  nodes: {
    q: {
      id: 'q',
      type: 'assessment',
      messages: [line('問')],
      replies: [
        { ...line('好'), id: 'right', intent: 'a', valid: true, nextNodeId: 'pick' },
        { ...line('錯'), id: 'wrong', intent: 'b', valid: false, feedback: 'because' },
      ],
    },
    pick: {
      id: 'pick',
      type: 'branch',
      messages: [line('揀')],
      replies: [
        { ...line('甲'), id: 'a', intent: 'a', valid: true, nextNodeId: 'pa' },
        { ...line('乙'), id: 'b', intent: 'b', valid: true, nextNodeId: 'pb' },
      ],
    },
    pa: { id: 'pa', type: 'message', messages: [line('甲')], nextNodeId: 'end' },
    pb: { id: 'pb', type: 'message', messages: [line('乙')], nextNodeId: 'end' },
    end: { id: 'end', type: 'completion', messages: [line('完')] },
  },
};
check('tiny conversation is valid', validateConversation(tiny).length === 0, validateConversation(tiny).join('; '));

let s = engine.startSession(tiny, 'guided', 't0');
check('starts at the start node', s.nodeId === 'q' && s.turns.length === 1 && s.turns[0].speaker === 'them');
const w1 = engine.chooseReply(tiny, s, 'wrong');
check('wrong reply gives feedback', w1.kind === 'wrong' && w1.feedback === 'because');
const w2 = engine.chooseReply(tiny, w1.session, 'wrong');
check('tapping the same wrong reply again is ignored', w2.kind === 'ignored');
const ok = engine.chooseReply(tiny, w1.session, 'right');
check('right reply after a mistake moves on', ok.kind === 'advanced' && ok.session.nodeId === 'pick');
check('a mistake is not first-try', ok.session.graded === 1 && ok.session.firstTry === 0);
const dup = engine.chooseReply(tiny, ok.session, 'right');
check('tapping an old reply again does nothing (no duplicate message)', dup.kind === 'ignored' && dup.session.turns.length === ok.session.turns.length);
const a = engine.chooseReply(tiny, ok.session, 'a');
const b = engine.chooseReply(tiny, ok.session, 'b');
check('branches lead to different messages', a.session.turns.at(-2).line.cantonese !== b.session.turns.at(-2).line.cantonese);
check('branches converge and complete', a.session.status === 'completed' && b.session.status === 'completed' && a.session.nodeId === 'end');
check('branch choices are never graded', a.session.graded === 1 && b.session.graded === 1);
check('finished session offers no replies', engine.currentReplies(tiny, a.session).length === 0);
check('replying after the end is ignored', engine.chooseReply(tiny, a.session, 'a').kind === 'ignored');
check('progress reaches 100%', engine.sessionProgress(tiny, a.session) === 1);
check('exchange count follows the longest route', engine.exchangeCount(tiny) === 2);

// resuming: a saved session (JSON round trip) carries on exactly where it was
const saved = JSON.parse(JSON.stringify(ok.session));
const resumed = engine.chooseReply(tiny, saved, 'b');
check('resumed session continues the same route', resumed.kind === 'advanced' && JSON.stringify(resumed.session.turns) === JSON.stringify(b.session.turns));

// deterministic
const again = engine.chooseReply(tiny, engine.chooseReply(tiny, engine.startSession(tiny, 'guided', 't0'), 'wrong', 't0').session, 'right', 't0');
const first = engine.chooseReply(tiny, engine.chooseReply(tiny, engine.startSession(tiny, 'guided', 't0'), 'wrong', 't0').session, 'right', 't0');
check('same choices give the same session', JSON.stringify(again.session) === JSON.stringify(first.session));

// scoring
const perfect = engine.chooseReply(tiny, engine.chooseReply(tiny, engine.startSession(tiny, 'challenge'), 'right').session, 'a').session;
check('no mistakes and no hints = 3 stars', starsFor(perfect) === 3);
check('a mistake on the only question = 1 star (still rewarded)', starsFor(a.session) === 1);
let hinted = perfect;
for (let i = 0; i < 4; i++) hinted = engine.recordHint(hinted, 0);
check('hints count', hinted.hintsUsed === 4 && hinted.turns[0].hinted === true);
check('hints lower the Challenge score', starsFor(hinted) < 3);
check('hints don’t lower Guided', starsFor({ ...hinted, mode: 'guided' }) === 3);

// personal details fill every placeholder, in all three languages
const dale = {
  ...EXAMPLE_SLOTS,
  name: { hanzi: 'Dale', jyutping: 'Dale', english: 'Dale' },
  country: { hanzi: '澳洲', jyutping: 'ou3 zau1', english: 'Australia' },
  job: { hanzi: '工程師', jyutping: 'gung1 cing4 si1', english: 'an engineer' },
};
for (const c of RAW) {
  const text = JSON.stringify(personalise(c, dale).nodes);
  check(`${c.id}: no placeholder left unfilled`, !/\{(name|country|place|job)\}/.test(text));
}
const ahSi = personalise(RAW.find((c) => c.id === 'meeting-someone-new'), dale);
const nameReply = ahSi.nodes.hello.replies.find((r) => r.id === 'name');
check('name reply uses the learner’s name', nameReply.cantonese === '你好！我叫Dale。' && nameReply.english === 'Hi! I’m Dale.');
const countryReply = ahSi.nodes.from.replies.find((r) => r.id === 'country');
check('country reply uses the learner’s country', countryReply.cantonese === '我係澳洲人。' && countryReply.jyutping === 'ngo5 hai6 ou3 zau1 jan4.');
check('job line reads naturally in English', ahSi.nodes['your-job'].messages[0].english === 'Oh, you’re an engineer! Impressive!');
check('personalising leaves the original alone', RAW.find((c) => c.id === 'meeting-someone-new').nodes.hello.replies[0].cantonese.includes('{name}'));

// 4. malformed conversations fail validation
const broken = (patch) => validateConversation({ ...tiny, ...patch });
check('missing start node fails', broken({ startNodeId: 'nope' }).length > 0);
check('missing next node fails', broken({ nodes: { ...tiny.nodes, pa: { ...tiny.nodes.pa, nextNodeId: 'nowhere' } } }).length > 0);
check('a loop fails', broken({ nodes: { ...tiny.nodes, pa: { ...tiny.nodes.pa, nextNodeId: 'q' } } }).some((p) => p.includes('loop')));
check(
  'a wrong reply without feedback fails',
  broken({ nodes: { ...tiny.nodes, q: { ...tiny.nodes.q, replies: [tiny.nodes.q.replies[0], { ...tiny.nodes.q.replies[1], feedback: '' }] } } }).length > 0,
);
check(
  'an invalid reply on a branch fails',
  broken({ nodes: { ...tiny.nodes, pick: { ...tiny.nodes.pick, replies: [tiny.nodes.pick.replies[0], { ...tiny.nodes.pick.replies[1], valid: false, feedback: 'x' }] } } }).length > 0,
);
check('bad Jyutping fails', broken({ nodes: { ...tiny.nodes, end: { ...tiny.nodes.end, messages: [{ ...line('完'), jyutping: 'Hou' }] } } }).length > 0);
check('missing English fails', broken({ nodes: { ...tiny.nodes, end: { ...tiny.nodes.end, messages: [{ ...line('完'), english: '' }] } } }).length > 0);
check('an unreachable node fails', broken({ nodes: { ...tiny.nodes, extra: { id: 'extra', type: 'completion', messages: [line('多')] } } }).length > 0);

fs.rmSync(outDir, { recursive: true, force: true });
console.log(`${CONVERSATIONS.length} conversations (${PREVIEWS.length} coming soon), ${routes} routes played, ${passed} checks passed`);
if (failures.length) {
  console.log(`\n${failures.length} failed:\n- ` + failures.join('\n- '));
  process.exit(1);
}
console.log('All good.');
