import { Character, WorldLocation } from '../types';

export const CHARACTERS: Record<string, Character> = {
  ling: { id: 'ling', name: 'Ling', nameCantonese: '阿玲', role: 'Café owner', description: 'Ling the café owner', voice: 'female' },
  // DRAFT name: to be checked with a native speaker
  kit: { id: 'kit', name: 'Kit', nameCantonese: '阿傑', role: 'Your new colleague', description: 'Kit, your new colleague', voice: 'male' },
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
    available: false,
    comingSoon: 'Coming soon! Chat with your neighbours here.',
  },
  {
    id: 'market',
    name: 'Market',
    nameCantonese: '街市',
    available: false,
    comingSoon: 'Coming soon! Buy fruit and vegetables here.',
  },
  {
    id: 'park',
    name: 'Park',
    nameCantonese: '公園',
    available: false,
    comingSoon: 'Coming soon! Make small talk in the park.',
  },
];
