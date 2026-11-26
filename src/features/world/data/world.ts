import { Character, WorldLocation } from '../types';

export const CHARACTERS: Record<string, Character> = {
  ling: { id: 'ling', name: 'Ling', nameCantonese: '阿玲', role: 'Café owner', description: 'Ling the café owner', voice: 'female' },
  // DRAFT name: to be checked with a native speaker
  kit: { id: 'kit', name: 'Kit', nameCantonese: '阿傑', role: 'Your new colleague', description: 'Kit, your new colleague', voice: 'male' },
  // DRAFT names: to be checked with a native speaker
  janje: {
    id: 'janje',
    name: 'Jan Je',
    nameCantonese: '珍姐',
    role: 'Fruit stall owner',
    description: 'Jan Je, who runs the fruit stall',
    voice: 'female',
  },
  chanbaak: {
    id: 'chanbaak',
    name: 'Chan Baak',
    nameCantonese: '陳伯',
    role: 'Chess player in the park',
    description: 'Chan Baak, who plays chess in the park',
    voice: 'male',
  },
  leungje: {
    id: 'leungje',
    name: 'Leung Je',
    nameCantonese: '梁姐',
    role: 'Restaurant hostess',
    description: 'Leung Je, the restaurant hostess',
    voice: 'female',
  },
  hosaang: {
    id: 'hosaang',
    name: 'Ho Saang',
    nameCantonese: '何生',
    role: 'MTR station staff',
    description: 'Ho Saang, who works at the MTR station',
    voice: 'male',
  },
  ahsi: { id: 'ahsi', name: 'Ah Si', nameCantonese: '阿詩', role: 'Shop assistant', description: 'Ah Si, the shop assistant', voice: 'female' },
  // DRAFT: 黃生 (Mr Wong) rather than 黃醫生, since he's a pharmacist, not a doctor. To check.
  wongsaang: {
    id: 'wongsaang',
    name: 'Wong Saang',
    nameCantonese: '黃生',
    role: 'Pharmacist',
    description: 'Wong Saang, the pharmacist',
    voice: 'male',
  },
  ahyan: { id: 'ahyan', name: 'Ah Yan', nameCantonese: '阿欣', role: 'Your neighbour', description: 'Ah Yan, your neighbour', voice: 'female' },
  // 嫲嫲 is your father's mother (婆婆 would be your mother's mother)
  grandma: { id: 'grandma', name: 'Grandma', nameCantonese: '嫲嫲', role: 'Your grandmother', description: 'Grandma, your grandmother', voice: 'female' },
};

export const LOCATIONS: WorldLocation[] = [
  {
    id: 'cafe',

    icon: '☕',
    name: 'Café',
    nameCantonese: '茶餐廳',
    available: true,
    comingSoon: '',
    characterId: 'ling',
    intro:
      'Ling runs this little cha chaan teng (茶餐廳), a Hong Kong-style café famous for milk tea and pineapple buns. It’s 8 o’clock in the morning and she’s just opened up.',
    welcome: 'Welcome to the café! 歡迎！',
  },
  {
    id: 'office',

    icon: '💼',
    name: 'Office',
    nameCantonese: '寫字樓',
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
    nameCantonese: '屋企',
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
    nameCantonese: '街市',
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
    nameCantonese: '公園',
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
    nameCantonese: '酒樓',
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
    nameCantonese: '地鐵站',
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
    nameCantonese: '時裝店',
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
    nameCantonese: '藥房',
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
    nameCantonese: '嫲嫲屋企',
    available: true,
    comingSoon: '',
    characterId: 'grandma',
    intro:
      'Every Sunday the whole family squeezes into Grandma’s little flat for dinner. She’s been cooking since lunchtime: steamed fish, soup and choi sum, and she’ll want to hear all your news.',
    welcome: 'Welcome to Grandma’s! 歡迎！',
  },
];
