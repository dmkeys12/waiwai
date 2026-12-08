import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const tableBooking: Conversation = {
  id: 'table-booking',
  title: 'Booking a Table',
  description: 'Book a table with Leung Je.',
  scenario: 'You’ve asked Leung Je for a table at her restaurant tonight, and she’s replied.',
  difficulty: 'beginner_plus',
  characterId: 'leungje',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say how many people', 'Give your name', 'Choose a drink'],
  keyPhrases: [
    line('三個人。', 'saam1 go3 jan4.', 'Three people.'),
    line('我叫{name}。', 'ngo5 giu3 {name}.', 'I’m {name}.'),
    line('茶，唔該。', 'caa4, m4 goi1.', 'Tea, please.'),
  ],
  requiredUnitId: 'u4',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'assessment', [line('你好！我係梁姐。', 'nei5 hou2! ngo5 hai6 loeng4 ze1.', 'Hello! It’s Leung Je.'), line('幾多個人呀？', 'gei2 do1 go3 jan4 aa3?', 'How many people?')], [
      yes('three', 'say_people', ['三個人。', 'saam1 go3 jan4.', 'Three people.'], 'name'),
      yes('two', 'say_people', ['兩個人。', 'loeng5 go3 jan4.', 'Two people.'], 'name', 'Before 個, two is 兩.'),
      no('age', 'wrong_count', ['我二十歲。', 'ngo5 ji6 sap6 seoi3.', 'I’m twenty.'], 'That’s your age! She asked how many people (幾多個人): 三個人.'),
    ]),
    node('name', 'assessment', [line('你叫咩名呀？', 'nei5 giu3 me1 meng2 aa3?', 'What’s your name?')], [
      yes('giu', 'give_name', ['我叫{name}。', 'ngo5 giu3 {name}.', 'I’m {name}.'], 'drinks'),
      yes('hai', 'give_name', ['我係{name}。', 'ngo5 hai6 {name}.', 'I’m {name}.'], 'drinks'),
      no('leung', 'wrong_name', ['我係梁姐。', 'ngo5 hai6 loeng4 ze1.', 'I’m Leung Je.'], 'That’s her name! Give yours: 我叫… and your name.'),
    ]),
    node('drinks', 'assessment', [line('好！飲咩呀？茶定水？', 'hou2! jam2 me1 aa3? caa4 ding6 seoi2?', 'Great! What would you like to drink? Tea or water?')], [
      yes('tea', 'order_drink', ['茶，唔該。', 'caa4, m4 goi1.', 'Tea, please.'], 'noodles', 'Restaurants in Hong Kong usually pour tea as soon as you sit down.'),
      yes('water', 'order_drink', ['水，唔該。', 'seoi2, m4 goi1.', 'Water, please.'], 'noodles'),
      no('takeaway', 'wrong_order', ['攞走，唔該。', 'lo2 zau2, m4 goi1.', 'To take away, please.'], 'You’re eating in, so no takeaway! She asked tea or water (茶定水): 茶，唔該.'),
    ]),
    node('noodles', 'branch', [line('你哋要唔要麵呀？麵好好食！', 'nei5 dei6 jiu3 m4 jiu3 min6 aa3? min6 hou2 hou2 sik6!', 'Would you like noodles? They’re really tasty!')], [
      yes('yes', 'accept', ['要呀，唔該！', 'jiu3 aa3, m4 goi1!', 'Yes, please!'], 'end'),
      yes('no', 'decline', ['唔要，唔該。', 'm4 jiu3, m4 goi1.', 'No, thanks.'], 'end'),
    ]),
    node('end', 'completion', [line('好！多謝！拜拜！', 'hou2! do1 ze6! baai1 baai3!', 'Great! Thank you! Bye!')]),
  ),
};
