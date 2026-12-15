import { WorldMission } from '@/features/world/types';

/**
 * Out on the street: a passer-by in the Neighbourhood stops you to ask the time, and is surprised you speak
 * Cantonese. Played with whichever woman you stopped on the pavement. Uses Units 6 and 7 (而家, 幾點, 識講).
 * No recommended lesson: it's found on the street, not suggested after a lesson.
 * DRAFT: all Cantonese here needs native-speaker review.
 */
export const strangerTime: WorldMission = {
  id: 'street-what-time',
  title: 'What Time Is It?',
  locationId: 'pavement-neighbourhood',
  description: 'Someone on the street asks you the time, then asks about your Cantonese.',
  difficulty: 'Beginner',
  requiredVocabularyIds: ['mhoujisi', 'jigaa', 'dim', 'sik1', 'siusiu', 'lek', 'baaibaai'],
  startNodeId: 'ask',
  completionMessage: 'Nice! You helped a stranger with the time, in Cantonese.',
  review: 'draft',
  nodes: {
    ask: {
      id: 'ask',
      speakerId: 'stranger-f',
      expression: 'waving',
      line: { target: '唔好意思，而家幾點呀？', roman: 'm4 hou2 ji3 si1, ji4 gaa1 gei2 dim2 aa3?', english: 'Excuse me, what time is it now?' },
      choices: [
        {
          id: 'ask-three',
          target: '而家三點。',
          roman: 'ji4 gaa1 saam1 dim2.',
          english: 'It’s three o’clock.',
          isAppropriate: true,
          nextNodeId: 'cantonese',
          wordIds: ['jigaa', 'saam', 'dim'],
        },
        {
          id: 'ask-half',
          target: '而家三點半。',
          roman: 'ji4 gaa1 saam1 dim2 bun3.',
          english: 'It’s half past three.',
          isAppropriate: true,
          nextNodeId: 'cantonese',
          wordIds: ['jigaa', 'saam', 'dim', 'bun'],
        },
        {
          id: 'ask-age',
          target: '我三十歲。',
          roman: 'ngo5 saam1 sap6 seoi3.',
          english: 'I’m thirty years old.',
          isAppropriate: false,
          feedback: 'That’s your age! She asked the time. Try 而家三點。 (It’s three o’clock.)',
          wordIds: ['saam', 'sap', 'seoi'],
        },
      ],
    },
    cantonese: {
      id: 'cantonese',
      speakerId: 'stranger-f',
      expression: 'happy',
      line: { target: '唔該晒！你識講廣東話㗎？', roman: 'm4 goi1 saai3! nei5 sik1 gong2 gwong2 dung1 waa2 gaa4?', english: 'Thanks so much! You can speak Cantonese?' },
      choices: [
        {
          id: 'cantonese-little',
          target: '識少少。',
          roman: 'sik1 siu2 siu2.',
          english: 'A little.',
          isAppropriate: true,
          nextNodeId: 'praise',
          wordIds: ['sik1', 'siusiu'],
        },
        {
          id: 'cantonese-yes',
          target: '係呀，我識講少少廣東話。',
          roman: 'hai6 aa3, ngo5 sik1 gong2 siu2 siu2 gwong2 dung1 waa2.',
          english: 'Yes, I can speak a little Cantonese.',
          isAppropriate: true,
          nextNodeId: 'praise',
          wordIds: ['hai', 'sik1', 'gong', 'siusiu', 'gwongdungwaa'],
        },
        {
          id: 'cantonese-bill',
          target: '唔該，埋單！',
          roman: 'm4 goi1, maai4 daan1!',
          english: 'The bill, please!',
          isAppropriate: false,
          feedback: 'That’s for asking for the bill in a restaurant! She asked if you speak Cantonese. Try 識少少。 (A little.)',
          wordIds: ['mgoi', 'maaidaan'],
        },
      ],
    },
    praise: {
      id: 'praise',
      speakerId: 'stranger-f',
      expression: 'happy',
      line: { target: '好叻呀！拜拜！', roman: 'hou2 lek1 aa3! baai1 baai3!', english: 'You’re so good! Bye!' },
      choices: [
        {
          id: 'praise-thanks',
          target: '多謝！拜拜！',
          roman: 'do1 ze6! baai1 baai3!',
          english: 'Thank you! Bye!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['doze', 'baaibaai'],
        },
        {
          id: 'praise-bye',
          target: '拜拜！',
          roman: 'baai1 baai3!',
          english: 'Bye!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['baaibaai'],
        },
        {
          id: 'praise-morning',
          target: '早晨！',
          roman: 'zou2 san4!',
          english: 'Good morning!',
          isAppropriate: false,
          feedback: '早晨 is for saying hello in the morning. She’s saying goodbye: say 拜拜！ (And for a compliment, 多謝！)',
          wordIds: ['zousan'],
        },
      ],
    },
    bye: {
      id: 'bye',
      speakerId: 'stranger-f',
      expression: 'waving',
      line: { target: '拜拜！', roman: 'baai1 baai3!', english: 'Bye!' },
      isTerminal: true,
    },
  },
};
