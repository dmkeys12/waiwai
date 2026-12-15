import { lang, LANGUAGES, LanguageId, liveList, liveRecord } from '@/languages';
import { Character, WorldLocation } from '../types';

/** The cast, with their Cantonese names */
const CAST: Record<string, Character> = {
  ling: { id: 'ling', name: 'Ling', targetName: '阿玲', role: 'Café owner', description: 'Ling the café owner', voice: 'female' },
  // DRAFT name: to be checked with a native speaker
  kit: { id: 'kit', name: 'Kit', targetName: '阿傑', role: 'Your new colleague', description: 'Kit, your new colleague', voice: 'male' },
  // DRAFT names: to be checked with a native speaker
  janje: {
    id: 'janje',
    name: 'Jan Je',
    targetName: '珍姐',
    role: 'Fruit stall owner',
    description: 'Jan Je, who runs the fruit stall',
    voice: 'female',
  },
  chanbaak: {
    id: 'chanbaak',
    name: 'Chan Baak',
    targetName: '陳伯',
    role: 'Chess player in the park',
    description: 'Chan Baak, who plays chess in the park',
    voice: 'male',
  },
  leungje: {
    id: 'leungje',
    name: 'Leung Je',
    targetName: '梁姐',
    role: 'Restaurant hostess',
    description: 'Leung Je, the restaurant hostess',
    voice: 'female',
  },
  hosaang: {
    id: 'hosaang',
    name: 'Ho Saang',
    targetName: '何生',
    role: 'MTR station staff',
    description: 'Ho Saang, who works at the MTR station',
    voice: 'male',
  },
  ahsi: { id: 'ahsi', name: 'Ah Si', targetName: '阿詩', role: 'Shop assistant', description: 'Ah Si, the shop assistant', voice: 'female' },
  // DRAFT: 黃生 (Mr Wong) rather than 黃醫生, since he's a pharmacist, not a doctor. To check.
  wongsaang: {
    id: 'wongsaang',
    name: 'Wong Saang',
    targetName: '黃生',
    role: 'Pharmacist',
    description: 'Wong Saang, the pharmacist',
    voice: 'male',
  },
  ahyan: { id: 'ahyan', name: 'Ah Yan', targetName: '阿欣', role: 'Your neighbour', description: 'Ah Yan, your neighbour', voice: 'female' },
  // 嫲嫲 is your father's mother (婆婆 would be your mother's mother)
  // Mong Kok and the Island (DRAFT names: to check with a native speaker)
  laisifu: { id: 'laisifu', name: 'Lai Sifu', targetName: '黎師傅', role: 'Taxi driver', description: 'Lai Sifu, the taxi driver', voice: 'male' },
  ahkei: { id: 'ahkei', name: 'Ah Kei', targetName: '阿琪', role: 'Cinema ticket seller', description: 'Ah Kei, who sells cinema tickets', voice: 'female' },
  fongje: { id: 'fongje', name: 'Fong Je', targetName: '芳姐', role: 'Snack stall owner', description: 'Fong Je, who runs the snack stall', voice: 'female' },
  ahfung: { id: 'ahfung', name: 'Ah Fung', targetName: '阿峰', role: 'Electronics salesman', description: 'Ah Fung, the electronics salesman', voice: 'male' },
  ahman: { id: 'ahman', name: 'Ah Man', targetName: '阿敏', role: 'Hairdresser', description: 'Ah Man, the hairdresser', voice: 'female' },
  cheungsaang: { id: 'cheungsaang', name: 'Cheung Saang', targetName: '張生', role: 'Ferry ticket seller', description: 'Cheung Saang, who sells ferry tickets', voice: 'male' },
  ahkeung: { id: 'ahkeung', name: 'Ah Keung', targetName: '阿強', role: 'Seafood restaurant waiter', description: 'Ah Keung, the seafood restaurant waiter', voice: 'male' },
  leibaak: { id: 'leibaak', name: 'Lei Baak', targetName: '李伯', role: 'Bike rental owner', description: 'Lei Baak, who rents out bikes', voice: 'male' },
  ahching: { id: 'ahching', name: 'Ah Ching', targetName: '阿晴', role: 'Beach kiosk worker', description: 'Ah Ching, who works at the beach kiosk', voice: 'female' },
  meije: { id: 'meije', name: 'Mei Je', targetName: '美姐', role: 'Hiker', description: 'Mei Je, a friendly hiker', voice: 'female' },
  grandma: { id: 'grandma', name: 'Grandma', targetName: '嫲嫲', role: 'Your grandmother', description: 'Grandma, your grandmother', voice: 'female' },
  // people you stop on the street (each is drawn as whichever walker you stopped: see data/strangers.ts)
  'stranger-f': { id: 'stranger-f', name: 'Passer-by', targetName: '路人', role: 'Someone on the street', description: 'a woman on the street', voice: 'female' },
  'stranger-m': { id: 'stranger-m', name: 'Passer-by', targetName: '路人', role: 'Someone on the street', description: 'a man on the street', voice: 'male' },
};

/** The cast, with their names in the language being learned (from its pack) */
export const CHARACTERS: Record<string, Character> = liveRecord(() => {
  const names = lang().characters ?? {};
  return Object.fromEntries(
    Object.entries(CAST).map(([id, c]) => {
      const n = names[id];
      // the description says their name too ("Ling the café owner")
      if (!n) return [id, c];
      const description = n.role ? `${n.name} (${n.role})` : c.description.replace(c.name, n.name);
      return [id, { ...c, name: n.name, targetName: n.targetName, role: n.role ?? c.role, description }];
    }),
  );
});

/** The places, as in Cantonese */
const PLACES: WorldLocation[] = [
  {
    id: 'cafe',

    icon: '☕',
    name: 'Café',
    targetName: '茶餐廳',
    available: true,
    comingSoon: '',
    characterId: 'ling',
    intro:
      'Ling runs this little cha chaan teng (茶餐廳), a Hong Kong-style café famous for milk tea and pineapple buns. The kettle is always on, and everyone is welcome.',
    welcome: 'Welcome to the café! 歡迎！',
  },
  {
    id: 'office',

    icon: '💼',
    name: 'Office',
    targetName: '寫字樓',
    available: true,
    comingSoon: '',
    characterId: 'kit',
    intro:
      'It’s your first day at a busy office by the harbour. Kit sits at the next desk, and he’s the first person to say hello.',
    welcome: 'Welcome to the office! 歡迎！',
  },
  {
    id: 'home',

    icon: '🏠',
    name: 'Apartment',
    targetName: '屋企',
    available: true,
    comingSoon: '',
    characterId: 'ahyan',
    intro:
      'Ah Yan lives just down the corridor, and her flat looks out over the harbour. She’s invited you over for a cup of tea and a chat.',
    welcome: 'Welcome to Ah Yan’s flat! 歡迎！',
  },
  {
    id: 'market',

    icon: '🍊',
    name: 'Market',
    targetName: '街市',
    available: true,
    comingSoon: '',
    characterId: 'janje',
    intro:
      'Jan Je has run this fruit and vegetable stall in the wet market (街市) for twenty years. She knows every regular by name, and she’s happy to chat about prices.',
    welcome: 'Welcome to the market! 歡迎！',
  },
  {
    id: 'park',

    icon: '🌳',
    name: 'Park',
    targetName: '公園',
    available: true,
    comingSoon: '',
    characterId: 'chanbaak',
    intro:
      'Chan Baak is retired, and most mornings he’s at the stone chess table by the harbour, waiting for someone to play Chinese chess (象棋) with. Today the seat across from him is empty.',
    welcome: 'Welcome to the park! 歡迎！',
  },

  // ── Across the harbour (second map) ──
  {
    id: 'dimsum',

    icon: '🥟',
    name: 'Dim Sum',
    targetName: '酒樓',
    available: true,
    comingSoon: '',
    characterId: 'leungje',
    intro:
      'It’s Sunday morning, and this big Cantonese restaurant is full of families having yum cha (飲茶): tea and dim sum. Leung Je runs the front desk and finds everyone a table.',
    welcome: 'Welcome to the restaurant! 歡迎光臨！',
  },
  {
    id: 'mtr',

    icon: '🚇',
    name: 'MTR',
    targetName: '地鐵站',
    available: true,
    comingSoon: '',
    characterId: 'hosaang',
    intro:
      'This busy MTR station is where you start most journeys. Ho Saang sits at the customer service window, helping people find their way and top up their Octopus cards.',
    welcome: 'Welcome to the MTR! 歡迎！',
  },
  {
    id: 'clothes',

    icon: '👕',
    name: 'Clothes Shop',
    targetName: '時裝店',
    available: true,
    comingSoon: '',
    characterId: 'ahsi',
    intro:
      'A bright little boutique full of T-shirts, shirts and dresses in every colour. Ah Si works at the till and loves helping people find the right size.',
    welcome: 'Welcome to the shop! 歡迎光臨！',
  },
  {
    id: 'pharmacy',

    icon: '💊',
    name: 'Pharmacy',
    targetName: '藥房',
    available: true,
    comingSoon: '',
    characterId: 'wongsaang',
    intro:
      'You woke up feeling unwell, so you’ve come to the pharmacy round the corner. Wong Saang, the pharmacist, is kind and patient, and always knows what to suggest.',
    welcome: 'Welcome to the pharmacy! 歡迎！',
  },
  {
    id: 'family',

    icon: '👵',
    name: 'Grandma’s',
    targetName: '嫲嫲屋企',
    available: true,
    comingSoon: '',
    characterId: 'grandma',
    intro:
      'Every Sunday the whole family squeezes into Grandma’s little flat for dinner. She’s been cooking since lunchtime: steamed fish, soup and choi sum, and she’ll want to hear all your news.',
    welcome: 'Welcome to Grandma’s! 歡迎！',
  },

  // ── Mong Kok (third map) and the Island (fourth map) ──
  {
    id: 'taxi',
    icon: '🚕',
    name: 'Taxi Rank',
    targetName: '的士站',
    available: true,
    comingSoon: '',
    characterId: 'laisifu',
    intro:
      'Lai Sifu has driven a red Hong Kong taxi for thirty years. He knows every street in Kowloon and loves a chat on the way.',
    welcome: 'Hop in! 上車啦！',
  },
  {
    id: 'cinema',
    icon: '🎬',
    name: 'Cinema',
    targetName: '戲院',
    available: true,
    comingSoon: '',
    characterId: 'ahkei',
    intro:
      'An old Mong Kok cinema with a glowing marquee. Ah Kei sells the tickets and always knows which film is worth seeing.',
    welcome: 'Welcome to the cinema! 歡迎！',
  },
  {
    id: 'snacks',
    icon: '🍢',
    name: 'Snack Stall',
    targetName: '小食檔',
    available: true,
    comingSoon: '',
    characterId: 'fongje',
    intro:
      'Curry fish balls, egg waffles and skewers: Fong Je’s stall is the best-smelling corner of Mong Kok.',
    welcome: 'Welcome to the snack stall! 歡迎！',
  },
  {
    id: 'electronics',
    icon: '📱',
    name: 'Electronics',
    targetName: '電器舖',
    available: true,
    comingSoon: '',
    characterId: 'ahfung',
    intro:
      'A narrow shop packed with phones, chargers and gadgets. Ah Fung can find anything, and he’s open to a little bargaining.',
    welcome: 'Welcome to the shop! 歡迎光臨！',
  },
  {
    id: 'salon',
    icon: '💇',
    name: 'Hair Salon',
    targetName: '髮型屋',
    available: true,
    comingSoon: '',
    characterId: 'ahman',
    intro:
      'A bright little salon above the busy street. Ah Man has cut hair here for ten years and loves trying new styles.',
    welcome: 'Welcome to the salon! 歡迎！',
  },
  {
    id: 'pier',
    icon: '⛴️',
    name: 'Pier',
    targetName: '碼頭',
    available: true,
    comingSoon: '',
    characterId: 'cheungsaang',
    intro:
      'Ferries to the city leave from this little pier every half hour. Cheung Saang runs the ticket office and knows every timetable by heart.',
    welcome: 'Welcome to the pier! 歡迎！',
  },
  {
    id: 'seafood',
    icon: '🦐',
    name: 'Seafood',
    targetName: '海鮮酒家',
    available: true,
    comingSoon: '',
    characterId: 'ahkeung',
    intro:
      'Fish tanks bubble along the waterfront. Ah Keung will help you choose the freshest catch for dinner by the sea.',
    welcome: 'Welcome to the restaurant! 歡迎光臨！',
  },
  {
    id: 'bikes',
    icon: '🚲',
    name: 'Bike Rental',
    targetName: '單車舖',
    available: true,
    comingSoon: '',
    characterId: 'leibaak',
    intro:
      'Lei Baak has rented bikes to visitors since he retired from fishing. Rows of colourful bikes wait outside.',
    welcome: 'Welcome! 歡迎！',
  },
  {
    id: 'beach',
    icon: '🏖️',
    name: 'Beach',
    targetName: '沙灘',
    available: true,
    comingSoon: '',
    characterId: 'ahching',
    intro:
      'Golden sand, blue water and a kiosk full of cold drinks. Ah Ching works here every summer weekend.',
    welcome: 'Welcome to the beach! 歡迎！',
  },
  {
    id: 'hiking',
    icon: '🥾',
    name: 'Hiking Trail',
    targetName: '郊野公園',
    available: true,
    comingSoon: '',
    characterId: 'meije',
    intro:
      'The country park trail climbs to a lookout over the sea. Mei Je is resting at the shelter and loves to help other hikers.',
    welcome: 'Welcome to the trail! 歡迎！',
  },
];

/**
 * The places, with their names in the language being learned. A language without conversations yet (its pack's
 * `world.placesOpen` is false) shows them on its streets with their signs, but they don't open.
 */
export const LOCATIONS: WorldLocation[] = liveList(() => {
  const world = lang().world;
  if (!world) return PLACES;
  return PLACES.map((p) => {
    const here = world.places?.[p.id] ?? {};
    const name = here.name ?? p.name;
    const targetName = world.placeNames[p.id] ?? p.targetName;
    return {
      ...p,
      name,
      targetName,
      intro: here.intro ?? p.intro,
      welcome: here.welcome ?? p.welcome,
      // the Hong Kong signs' shorter wording is in Cantonese, so a sign here says its own names unless told otherwise
      sign: here.sign ?? [name, targetName],
      available: p.available && (world.placesOpen || !!world.openPlaces?.includes(p.id)),
      comingSoon: world.comingSoon,
    };
  });
});

/** A place's English name and icon in any language, not only the one being learned (e.g. on another learner's breakdown) */
export function placeIn(language: LanguageId, placeId: string): { name: string; icon?: string } | undefined {
  const p = PLACES.find((x) => x.id === placeId);
  if (!p) return undefined;
  return { name: LANGUAGES[language].world?.places?.[placeId]?.name ?? p.name, icon: p.icon };
}

/** The order the places come in */
export const PLACE_ORDER = PLACES.map((p) => p.id);
