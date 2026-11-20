import { Character, WorldLocation } from '../types';

export const CHARACTERS: Record<string, Character> = {
  ling: { id: 'ling', name: 'Ling', nameCantonese: '阿玲', role: 'Café owner' },
};

export const LOCATIONS: WorldLocation[] = [
  { id: 'cafe', name: 'Café', nameCantonese: '茶餐廳', available: true, comingSoon: '' },
  {
    id: 'office',
    name: 'Office',
    nameCantonese: '寫字樓',
    available: false,
    comingSoon: 'Coming soon! Practise Cantonese with coworkers here.',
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
