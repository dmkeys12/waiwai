import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { TILES, TileId } from './tiles';

/**
 * The five groups of tiles, in the order they're taught: three suits (numbered 1–9) and two kinds of honour tile.
 * Each comes four times in a set: 34 kinds, 136 tiles. (Full Hong Kong sets add 8 flower and season tiles; we leave them out.)
 */
export type GroupId = 'p' | 's' | 'm' | 'w' | 'd';

export interface TileGroup {
  id: GroupId;
  name: string;
  /** what the suit's called in Cantonese (suits only) */
  target?: string;
  roman?: string;
  emoji: string;
  tiles: TileId[];
  /** one line under the group's name */
  summary: string;
  /** how to tell them apart */
  howToRead: string;
  /** suits only: a run and three the same, for the group page */
  run?: TileId[];
  pung?: TileId[];
  /** per tile: a tip shown when you meet it */
  tips?: Partial<Record<TileId, string>>;
}

const ofSuit = (s: string) => TILES.filter((t) => t.suit === s).map((t) => t.id);

export const GROUPS: TileGroup[] = [
  {
    id: 'p',
    name: 'Dots',
    target: '筒',
    roman: 'tung4',
    emoji: '🔵',
    tiles: ofSuit('p'),
    summary: 'A suit numbered 1 to 9. Count the circles.',
    howToRead: 'Each tile shows its number as circles: two dots has two circles, nine dots has nine. One dot is a single big circle.',
    run: ['p3', 'p4', 'p5'],
    pung: ['p7', 'p7', 'p7'],
    tips: { p1: 'One big circle in the middle.', p5: 'Like the five on a dice.', p9: 'Three rows of three.' },
  },
  {
    id: 's',
    name: 'Bamboo',
    target: '索',
    roman: 'sok3',
    emoji: '🎋',
    tiles: ofSuit('s'),
    summary: 'A suit numbered 1 to 9. Count the sticks.',
    howToRead: 'Each tile shows its number as bamboo sticks. One bamboo is special: a single tall stick here (on many real sets it’s a bird).',
    run: ['s6', 's7', 's8'],
    pung: ['s2', 's2', 's2'],
    tips: { s1: 'On real sets this is often a bird, not a stick.', s5: 'Two, one, two: like the five dots.' },
  },
  {
    id: 'm',
    name: 'Characters',
    target: '萬',
    roman: 'maan6',
    emoji: '🀇',
    tiles: ofSuit('m'),
    summary: 'A suit numbered 1 to 9. Read the Chinese number on top.',
    howToRead: 'The top character is the number (一 one, 二 two, 三 three…). The red 萬 underneath is the same on all nine: it means “ten thousand”, and it’s how you know the suit.',
    run: ['m1', 'm2', 'm3'],
    pung: ['m9', 'm9', 'm9'],
    tips: {
      m1: '一 is one line.',
      m2: '二 is two lines.',
      m3: '三 is three lines.',
      m4: '四 is a box with legs inside.',
      m5: '五 looks a bit like a 5 with a lid.',
      m6: '六 has a dot on top and two legs.',
      m7: '七 is a cross with a hooked tail.',
      m8: '八 is two strokes, spreading apart.',
      m9: '九 has a hook to the right.',
    },
  },
  {
    id: 'w',
    name: 'Winds',
    emoji: '🌬️',
    tiles: ['wE', 'wS', 'wW', 'wN'],
    summary: 'Four honour tiles: East, South, West and North. They have no numbers.',
    howToRead: 'Each wind tile shows its direction’s character in dark blue. Winds can’t make a run, only three the same.',
    pung: ['wE', 'wE', 'wE'],
    tips: { wE: '東 East: the sun 日 rising behind a tree 木.', wS: '南 South.', wW: '西 West: also the 西 in 西瓜, watermelon.', wN: '北 North: two people back to back.' },
  },
  {
    id: 'd',
    name: 'Dragons',
    emoji: '🐉',
    tiles: ['dR', 'dG', 'dW'],
    summary: 'Three honour tiles: red, green and white.',
    howToRead: 'Red dragon is a red 中, green dragon is a green 發, and white dragon is a blank tile with a blue frame. Like winds, they make three the same, never a run.',
    pung: ['dR', 'dR', 'dR'],
    tips: { dR: '中 means “middle”. It’s called 紅中, “red middle”.', dG: '發 as in 發財, “get rich”.', dW: '白板 means “white board”: a blank tile.' },
  },
];

export const GROUP: Record<GroupId, TileGroup> = Object.fromEntries(GROUPS.map((g) => [g.id, g])) as Record<GroupId, TileGroup>;

const STORE_KEY = 'waiwai.mahjong.learnedGroups';

/** Which groups you've been through (on this device) */
export function useLearnedGroups(): [GroupId[] | null, (id: GroupId) => void] {
  const [learned, setLearned] = useState<GroupId[] | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY)
      .then((s) => setLearned(s ? (JSON.parse(s) as GroupId[]) : []))
      .catch(() => setLearned([]));
  }, []);
  const add = (id: GroupId) =>
    setLearned((was) => {
      const next = [...new Set([...(was ?? []), id])];
      AsyncStorage.setItem(STORE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  return [learned, add];
}
