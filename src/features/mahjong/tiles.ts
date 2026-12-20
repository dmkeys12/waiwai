/**
 * Hong Kong mahjong tiles and calls, with their Cantonese names (DRAFT: for Tiffany to check).
 * 34 kinds × 4 copies = 136 tiles (no flowers). Tile ids: m1–m9 萬 (characters), p1–p9 筒 (dots),
 * s1–s9 索 (bamboo), wE wS wW wN (winds), dR dG dW (dragons).
 */
export type Suit = 'm' | 'p' | 's';
export type TileId = string;

export interface TileInfo {
  id: TileId;
  suit?: Suit;
  /** 1–9 for suits */
  n?: number;
  /** written on the tile (for winds and dragons) */
  face?: string;
  /** what it's called, in characters, Jyutping and English */
  target: string;
  roman: string;
  english: string;
}

const NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const NUM_ROMAN = ['jat1', 'ji6', 'saam1', 'sei3', 'ng5', 'luk6', 'cat1', 'baat3', 'gau2'];
const NUM_EN = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

export const SUITS: Record<Suit, { target: string; roman: string; english: string; plural: string }> = {
  m: { target: '萬', roman: 'maan6', english: 'characters', plural: 'characters' },
  p: { target: '筒', roman: 'tung4', english: 'dots', plural: 'dots' },
  s: { target: '索', roman: 'sok3', english: 'bamboo', plural: 'bamboo' },
};

const suited: TileInfo[] = (['m', 'p', 's'] as Suit[]).flatMap((suit) =>
  NUM.map((c, i) => ({
    id: `${suit}${i + 1}`,
    suit,
    n: i + 1,
    target: `${c}${SUITS[suit].target}`,
    roman: `${NUM_ROMAN[i]} ${SUITS[suit].roman}`,
    english: `${NUM_EN[i]} ${SUITS[suit].english}`,
  })),
);

const honours: TileInfo[] = [
  { id: 'wE', face: '東', target: '東風', roman: 'dung1 fung1', english: 'East wind' },
  { id: 'wS', face: '南', target: '南風', roman: 'naam4 fung1', english: 'South wind' },
  { id: 'wW', face: '西', target: '西風', roman: 'sai1 fung1', english: 'West wind' },
  { id: 'wN', face: '北', target: '北風', roman: 'bak1 fung1', english: 'North wind' },
  { id: 'dR', face: '中', target: '紅中', roman: 'hung4 zung1', english: 'red dragon' },
  { id: 'dG', face: '發', target: '發財', roman: 'faat3 coi4', english: 'green dragon' },
  { id: 'dW', face: '', target: '白板', roman: 'baak6 baan2', english: 'white dragon' },
];

export const TILES: TileInfo[] = [...suited, ...honours];
export const TILE: Record<TileId, TileInfo> = Object.fromEntries(TILES.map((t) => [t.id, t]));

export interface Call {
  id: 'pung' | 'chow' | 'kong' | 'win' | 'selfDrawn';
  target: string;
  roman: string;
  english: string;
  /** when you say it */
  when: string;
}

export const CALLS: Record<Call['id'], Call> = {
  pung: { id: 'pung', target: '碰！', roman: 'pung3!', english: 'Pung!', when: 'Take a discard to make three the same' },
  chow: { id: 'chow', target: '上！', roman: 'soeng5!', english: 'Chow!', when: 'Take the discard of the player before you to make a run of three' },
  kong: { id: 'kong', target: '槓！', roman: 'gong3!', english: 'Kong!', when: 'Four the same' },
  win: { id: 'win', target: '食糊！', roman: 'sik6 wu2!', english: 'I win!', when: 'Someone throws out the last tile you need' },
  selfDrawn: { id: 'selfDrawn', target: '自摸！', roman: 'zi6 mo1!', english: 'I win, self-drawn!', when: 'You draw the last tile you need yourself' },
};

/** The players: you, then counter-clockwise (the order of play): Grandma on your right, Kit opposite, Ah Si on your left */
export const SEATS = [
  { who: undefined, name: 'You', targetName: '你' },
  { who: 'grandma', name: 'Grandma', targetName: '嫲嫲' },
  { who: 'kit', name: 'Kit', targetName: '阿傑' },
  { who: 'ahsi', name: 'Ah Si', targetName: '阿詩' },
] as const;

export interface TalkLine {
  target: string;
  roman: string;
  english: string;
}

/**
 * Table talk (DRAFT: for Tiffany to check). Grandma's lines are hers alone; the rest anyone at the table may say.
 * The learner's own line is 過 (pass).
 */
export const TALK = {
  start: { target: '嚟，開枱喇！', roman: 'lai4, hoi1 toi2 laa3!', english: 'Come on, let’s start!' },
  again: { target: '再嚟一鋪！', roman: 'zoi3 lai4 jat1 pou1!', english: 'Another round!' },
  draw: { target: '冇人食糊。', roman: 'mou5 jan4 sik6 wu2.', english: 'Nobody won.' },
  tipThrow: { target: '打呢隻啦。', roman: 'daa2 ni1 zek3 laa1.', english: 'Throw this one.' },
  tipPung: { target: '碰佢啦！', roman: 'pung3 keoi5 laa1!', english: 'Pung it!' },
  tipChow: { target: '上佢啦！', roman: 'soeng5 keoi5 laa1!', english: 'Chow it!' },
  tipPass: { target: '唔使要。', roman: 'm4 sai2 jiu3.', english: 'You don’t need it.' },
  tipWin: { target: '食糊呀！', roman: 'sik6 wu2 aa3!', english: 'You can win!' },
  tipSelfDrawn: { target: '自摸呀！', roman: 'zi6 mo1 aa3!', english: 'You drew your winning tile!' },
  tipReady: { target: '你聽牌喇！', roman: 'nei5 teng1 paai2 laa3!', english: 'You’re ready: one tile to win!' },
  yourTurn: { target: '輪到你喇！', roman: 'leon4 dou3 nei5 laa3!', english: 'It’s your turn!' },
  sorry: { target: '唔好意思！', roman: 'm4 hou2 ji3 si1!', english: 'Sorry!' },
  yay: { target: '好嘢！', roman: 'hou2 je5!', english: 'Yay!' },
  noWay: { target: '唔係嘛！', roman: 'm4 hai6 maa3!', english: 'No way!' },
  wellDone: { target: '好叻呀！', roman: 'hou2 lek1 aa3!', english: 'Well done!' },
  lucky: { target: '你好好彩！', roman: 'nei5 hou2 hou2 coi2!', english: 'You’re so lucky!' },
  thinking: { target: '諗下先…', roman: 'nam2 haa5 sin1…', english: 'Let me think…' },
  pass: { target: '過！', roman: 'gwo3!', english: 'Pass!' },
} satisfies Record<string, TalkLine>;
export type TalkId = keyof typeof TALK;
const GRANDMA_ONLY: TalkId[] = ['start', 'again', 'draw', 'tipThrow', 'tipPung', 'tipChow', 'tipPass', 'tipWin', 'tipSelfDrawn', 'tipReady'];

/** Every line the mahjong table can say, and who says it (for the recordings) */
export function mahjongLines(): { who?: string; target: string; roman: string }[] {
  const out: { who?: string; target: string; roman: string }[] = [];
  for (const seat of SEATS) {
    for (const t of TILES) out.push({ who: seat.who, target: t.target, roman: t.roman });
    for (const c of Object.values(CALLS)) out.push({ who: seat.who, target: c.target, roman: c.roman });
  }
  for (const [id, l] of Object.entries(TALK) as [TalkId, TalkLine][]) {
    if (id === 'pass') out.push({ who: undefined, target: l.target, roman: l.roman });
    else if (GRANDMA_ONLY.includes(id)) out.push({ who: 'grandma', target: l.target, roman: l.roman });
    else for (const seat of SEATS.slice(1)) out.push({ who: seat.who, target: l.target, roman: l.roman });
  }
  return out;
}
