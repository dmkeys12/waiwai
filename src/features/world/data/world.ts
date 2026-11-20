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
  ahyan: { id: 'ahyan', name: 'Ah Yan', nameCantonese: '阿欣', role: 'Your neighbour', description: 'Ah Yan, your neighbour', voice: 'female' },
};

export const LOCATIONS: WorldLocation[] = [
  {
    id: 'cafe',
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
    name: 'MTR',
    nameCantonese: '地鐵站',
    available: false,
    comingSoon: 'Coming soon! Ask the way and top up your Octopus card.',
  },
  {
    id: 'clothes',
    name: 'Clothes Shop',
    nameCantonese: '時裝店',
    available: false,
    comingSoon: 'Coming soon! Try on clothes and ask for other sizes and colours.',
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy',
    nameCantonese: '藥房',
    available: false,
    comingSoon: 'Coming soon! Say how you’re feeling and get some medicine.',
  },
  {
    id: 'family',
    name: 'Grandma’s',
    nameCantonese: '嫲嫲屋企',
    available: false,
    comingSoon: 'Coming soon! Meet the family for Sunday dinner.',
  },
];
