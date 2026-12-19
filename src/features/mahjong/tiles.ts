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

/** Every line the mahjong table can say, and who says it (for the recordings) */
export function mahjongLines(): { who?: string; target: string; roman: string }[] {
  const out: { who?: string; target: string; roman: string }[] = [];
  for (const seat of SEATS) {
    for (const t of TILES) out.push({ who: seat.who, target: t.target, roman: t.roman });
    for (const c of Object.values(CALLS)) out.push({ who: seat.who, target: c.target, roman: c.roman });
  }
  return out;
}
