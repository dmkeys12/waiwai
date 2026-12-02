/**
 * What to draw for each lesson icon, section icon and word picture (scripts/make-icons.js --all).
 * Most are described automatically from the lesson title or word meaning and its current emoji;
 * these overrides cover the tricky ones: emoji used by more than one lesson, numbers, look-alike
 * words (yes vs done, the four siblings, son vs younger brother) and emoji with writing in them.
 */

/** Sections and lessons: id -> what to draw */
const ICON_OVERRIDES = {
  s2: 'A steaming bowl of Hong Kong wonton noodle soup with chopsticks resting on it.',
  s3: 'A red Hong Kong taxi seen from the front-side, cute and chunky.',
  s4: 'A cosy little home: a small house with a potted plant by the door and a warm lit window.',
  s5: 'A party popper bursting with confetti and streamers.',
  s6: 'A bright morning sun peeking over a window sill with a small potted plant.',
  'u2-l1': 'Three simple friendly round faces side by side: one smiling, one waving, one winking.',
  'u2-l2': 'A name badge sticker with a blank white label (no writing), pinned on, with a tiny star.',
  'u2-l3': 'A small group of three friendly people standing together, arms around each other.',
  'u2-l4': 'Two hands shaking, with a small speech bubble above them.',
  'u3-l1': 'Four colourful wooden counting blocks in a row showing the digits 1, 2, 3 and 4 (digits allowed here).',
  'u3-l2': 'Three colourful wooden counting blocks showing the digits 5, 6 and 7 (digits allowed here).',
  'u3-l3': 'Three colourful wooden counting blocks showing the digits 8, 9 and 10 (digits allowed here).',
  'u3-l4': 'A small family of three standing together: a dad, a mum and a little girl.',
  'u3-l5': 'A birthday cake with candles lit.',
  'u3-l6': 'A round Hong Kong restaurant table set with bowls, chopsticks and a teapot, with chairs around it.',
  'u4-l1': 'A pair of chopsticks resting beside a cup of tea.',
  'u4-l3': 'A golden pineapple bun next to a small bowl of noodles.',
  'u4-l6': 'A restaurant bill on a small tray with a pen.',
  'u5-l4': 'A front door with a welcome mat and a little potted plant.',
  'u6-l2': 'A red map pin standing on a small folded map.',
  'u6-l3': 'A classic round alarm clock with two bells on top.',
  'u7-l2': 'A desk calendar with seven coloured day blocks across a week (no writing).',
  'u7-l3': 'A round wall clock showing three o’clock.',
  'u11-l4': 'A sun and a snowflake side by side, half warm orange and half icy blue.',
  'u12-l1': 'An open hand with a small sticking plaster on one finger.',
  'u12-l5': 'A mobile phone with a thermometer leaning on it.',
  'u13-l5': 'Two cups of coffee clinking together, with a small heart above.',
  'u14-l2': 'A calendar page with a red map pin stuck into it.',
  'u14-l3': 'A calendar page with one day crossed out and a small apologetic sweat drop.',
  'u14-l5': 'A dinner plate with chopsticks and a small lit candle beside it.',
  'u15-l4': 'A speech bubble with three gold stars inside it.',
  'u15-l5': 'An office building with a coffee cup in front of it and a rising sun behind.',
  'u16-l1': 'A circle that is half a bright sun and half a crescent moon with stars.',
  'u16-l2': 'A wristwatch with a leather strap.',
  'u16-l5': 'A planner page covered in colourful sticky notes.',
  'u18-l3': 'A speech bubble with a big exclamation mark inside.',
  'u18-l4': 'A tall person and a short person standing side by side, smiling.',
  'u10-l4': 'A speech bubble with a smiling face inside.',
  'u7-l1': 'Two desk calendar pages side by side, the left one with a small sun and the right one with a small moon and an arrow pointing to it (NO writing at all).',
  'u7-l5': 'Two friends meeting by surprise on a street corner, one waving happily, with a small sparkle of surprise between them.',
  'u9-l4': 'A little house close by in front and a tiny house far away on a hill behind it, with a dotted path between them.',
  'u17-l1': 'A chunky, friendly Hong Kong apartment block, fairly wide (not thin), with rows of windows, little air-conditioners and a door, and a small heart above it.',
  'u18-l1': 'A hand pointing at a strawberry cake in a little shop display, with a small price tag showing HK$ (only those letters).',
};

/** Word pictures: word id -> what to draw (each must point at one word in picture questions) */
const WORD_OVERRIDES = {
  jat: 'A wooden counting block showing the digit 1 (digit allowed here).',
  ji: 'A wooden counting block showing the digit 2 (digit allowed here).',
  saam: 'A wooden counting block showing the digit 3 (digit allowed here).',
  sei: 'A wooden counting block showing the digit 4 (digit allowed here).',
  ng: 'A wooden counting block showing the digit 5 (digit allowed here).',
  luk: 'A wooden counting block showing the digit 6 (digit allowed here).',
  cat: 'A wooden counting block showing the digit 7 (digit allowed here).',
  baat: 'A wooden counting block showing the digit 8 (digit allowed here).',
  gau: 'A wooden counting block showing the digit 9 (digit allowed here).',
  sap: 'A wooden counting block showing the number 10 (digits allowed here).',
  ling: 'A wooden counting block showing the digit 0 (digit allowed here).',
  baak: 'A shiny gold medal showing the number 100 (digits allowed here).',
  loeng: 'Two red apples side by side.',
  geido: 'A small pile of coins with a big question mark above it.',
  gei: 'A raffle ticket with a question mark on it (question mark allowed).',
  bingo: 'A plain grey silhouette of a person’s head and shoulders with a big question mark on it.',
  meje: 'A closed gift-wrapped mystery box with a question mark on it.',
  me: 'A big friendly question mark.',
  mou: 'An open empty hand, palm up, holding nothing, with a small puff of dust.',
  jau: 'An open hand, palm up, holding a shiny red apple.',
  gogo: 'A teenage boy (about 15), friendly and confident, in a school jacket.',
  zeze: 'A teenage girl (about 16) with a ponytail, friendly and confident.',
  daidai: 'A little boy (about 6) with a cheeky grin.',
  muimui: 'A little girl (about 5) with two pigtails, smiling.',
  zai: 'A baby boy in blue clothes, sitting and smiling.',
  neoi: 'A baby girl in pink clothes with a bow in her hair, sitting and smiling.',
  maamaa: 'A kind young mum with shoulder-length hair, smiling.',
  baabaa: 'A kind young dad with short hair and glasses, smiling.',
  zo: 'A clipboard checklist with every box ticked.',
  nidou: 'A red map pin pointing straight down at a spot right in front of us.',
  godou: 'A hand pointing into the distance towards a far-off little house.',
  gwongdungwaa: 'A speech bubble with the Hong Kong bauhinia flower (white five-petal flower on red) inside.',
  haidou: 'A café table and chair with a cup on the table.',
  ding: 'A signpost with two arrows pointing in different directions.',
  m: 'A round red "no" sign: a circle with a diagonal line through it.',
  giu: 'A person cupping a hand to their mouth, calling out a name, with small sound lines.',
  aaming: 'A friendly young man waving, with short neat hair and a hoodie.',
  saisaugaan: 'A clean toilet with a roll of toilet paper beside it.',
  sik1: 'A smiling cartoon brain with a lightbulb above it.',
  wui: 'A crystal ball glowing softly, showing a tiny sun inside (the future).',
  baatdaattung: 'A blue Hong Kong Octopus transport card with a cute octopus drawn on it (no writing).',
  daap: 'A transport ticket and a small bus side by side.',
  douArrive: 'A chequered finish flag planted at the end of a path.',
  bun: 'A round clock face with the top half shaded, showing half past.',
  dim: 'A round clock showing half past eight.',
  dimzung: 'A round clock showing exactly three o’clock.',
  singkei: 'A desk calendar showing a row of seven coloured day blocks (no writing).',
  tingjat: 'A desk calendar page with a small arrow pointing forward to the next page.',
  kamjat: 'A desk calendar page with a small arrow pointing back to the previous page.',
  jatDay: 'A bright smiling sun.',
  ngoHungry: 'An empty plate with a knife and fork, and a rumbling stomach swirl above it.',
  jigaa: 'A stopwatch with its hand at the top, glowing, meaning right now.',
  geisi: 'A round alarm clock with a question mark beside it.',
  heoi: 'A small plane taking off, angled upwards.',
  seoi2: 'A clear glass of water with a drop splashing.',
  caa: 'A Chinese teacup of green tea with steam.',
  naaicaa: 'A Hong Kong milk tea in a thick white cup, caramel-coloured.',
  gaafe: 'A cup of black coffee with steam and a coffee bean beside it.',
  bui: 'An empty clear drinking glass.',
  daantaat: 'A Hong Kong egg tart with a glossy yellow custard filling and flaky crust.',
  bolobaau: 'A golden Hong Kong pineapple bun with its crackly sugar top.',
  baau: 'A soft round bread roll.',
  min: 'A bowl of noodles with chopsticks lifting some up.',
  faan: 'A bowl of white rice with chopsticks.',
  maaidaan: 'A restaurant bill on a small tray with a pen.',
  lozau: 'A takeaway paper bag with food boxes inside.',
  gwai: 'A sparkling diamond on a price tag.',
  peng: 'A price tag with a small green down arrow on it.',
  cin: 'A small money bag with coins spilling out.',
  man: 'A few Hong Kong dollar coins stacked up.',
  jingam: 'A small bundle of banknotes (no writing).',
  keoidei: 'Two people standing a little way off, seen smaller in the distance, with a hand in the foreground pointing at them. (Not a close-up couple.)',
  lai: 'A small plane landing: angled DOWN towards a short runway, wheels out, with a curved arrow pointing down and towards us.',
  gamjat: "A tear-off desk calendar with today's page glowing and a bright star stuck on it (NO writing at all).",
  maai6: 'A friendly market stall with an awning and fruit, a hand passing a paper bag of fruit across the counter to a customer (NO writing at all).',
  daai: 'A single huge, chunky elephant filling the whole picture (no other animals).',
  sai: 'A single tiny mouse sitting alone, very small in the middle of the picture (no other animals).',
  geicoeng: 'An airport terminal building with big glass windows and a control tower beside it (no planes in front).',
  diksi: 'A RED Hong Kong taxi (red body, silver roof, a TAXI light on top), cute and chunky.',
};


/** Other pictures: the skill challenge icons, and blank level-badge shields (the app writes the label on top) */
const SHIELD = (metal) =>
  `A heraldic shield badge, seen straight from the front and perfectly symmetrical: a polished ${metal} metal rim with ` +
  'soft highlights, a smooth dark slate-blue face inside the rim, and a small sprout with two leaves at the bottom of the face. ' +
  'The middle of the face must be completely EMPTY and plain (a label is added later): NO letters, numbers or symbols anywhere.';
const EXTRA_ICONS = [
  { id: 'skill-listening', what: 'A pair of cosy over-ear headphones with small musical sound waves beside them. (Means: the Listening challenge.)' },
  { id: 'skill-speaking', what: 'A friendly microphone with a small speech bubble beside it. (Means: the Speaking challenge.)' },
  { id: 'skill-reading', what: 'An open book with a few small glowing Chinese-style brush marks floating above it (no real writing). (Means: the Reading challenge.)' },
  { id: 'shield-bronze', what: SHIELD('warm bronze') },
  { id: 'shield-deepbronze', what: SHIELD('deep reddish bronze') },
  { id: 'shield-silver', what: SHIELD('bright silver') },
  { id: 'shield-steel', what: SHIELD('blue-grey steel') },
  { id: 'shield-gold', what: SHIELD('rich gold') },
  { id: 'shield-jade', what: SHIELD('green jade stone with gold trim') },
];

function iconSpec(item) {
  if (ICON_OVERRIDES[item.id]) return ICON_OVERRIDES[item.id];
  if (item.kind === 'section') return `An icon for the course section "${item.title}" (${item.about}): draw the idea of the emoji ${item.emoji}.`;
  const what = item.review ? 'a conversation challenge' : `a lesson teaching: ${item.words.join(', ')}`;
  return `An icon for "${item.title}", ${what}. Draw the idea of the emoji ${item.emoji}, as an object from WaiWai’s Hong Kong.`;
}

function wordSpec(item) {
  const base = WORD_OVERRIDES[item.id] ?? `Draw the idea of the emoji ${item.emoji}.`;
  return `${base} (It stands for the word meaning "${item.english}", so it must clearly mean that.)`;
}

module.exports = { iconSpec, wordSpec, EXTRA_ICONS };
