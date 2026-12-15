import { WorldMission } from '@/features/world/types';

/**
 * Out on the street in Mong Kok: a man asks you to take his photo outside the cinema. Played with whichever man you
 * stopped on the pavement. Uses Units 1, 10 and 18 (可唔可以, 幫, 影相, 門口, 得).
 * No recommended lesson: it's found on the street, not suggested after a lesson.
 * DRAFT: all Cantonese here needs native-speaker review.
 */
export const strangerPhoto: WorldMission = {
  id: 'street-take-a-photo',
  title: 'Could You Take a Photo?',
  locationId: 'pavement-mongkok',
  description: 'Someone on the street asks you to take their photo.',
  difficulty: 'Beginner',
  requiredVocabularyIds: ['mhoujisi', 'homhoji', 'bong', 'jingsoeng', 'hoji', 'moumantai', 'dak', 'munhau', 'leng', 'baaibaai'],
  startNodeId: 'ask',
  completionMessage: 'Say cheese! You helped a stranger with a photo, in Cantonese.',
  review: 'draft',
  nodes: {
    ask: {
      id: 'ask',
      speakerId: 'stranger-m',
      expression: 'neutral',
      line: { target: '唔好意思，可唔可以幫我影張相呀？', roman: 'm4 hou2 ji3 si1, ho2 m4 ho2 ji5 bong1 ngo5 jing2 zoeng1 soeng2 aa3?', english: 'Excuse me, could you take a photo of me?' },
      choices: [
        {
          id: 'ask-sure',
          target: '可以，冇問題！',
          roman: 'ho2 ji5, mou5 man6 tai4!',
          english: 'Sure, no problem!',
          isAppropriate: true,
          nextNodeId: 'where',
          wordIds: ['hoji', 'moumantai'],
        },
        {
          id: 'ask-ok',
          target: '得！',
          roman: 'dak1!',
          english: 'OK!',
          isAppropriate: true,
          nextNodeId: 'where',
          wordIds: ['dak'],
        },
        {
          id: 'ask-money',
          target: '我冇錢。',
          roman: 'ngo5 mou5 cin2.',
          english: 'I don’t have any money.',
          isAppropriate: false,
          feedback: 'He isn’t asking for money, just a photo! Try 可以，冇問題！ (Sure, no problem!)',
          wordIds: ['ngo', 'mou', 'cin'],
        },
      ],
    },
    where: {
      id: 'where',
      speakerId: 'stranger-m',
      expression: 'happy',
      line: { target: '唔該晒！喺戲院門口影，得唔得呀？', roman: 'm4 goi1 saai3! hai2 hei3 jyun2 mun4 hau2 jing2, dak1 m4 dak1 aa3?', english: 'Thanks! Can we take it at the cinema entrance?' },
      choices: [
        {
          id: 'where-count',
          target: '得！一、二、三！',
          roman: 'dak1! jat1, ji6, saam1!',
          english: 'OK! One, two, three!',
          isAppropriate: true,
          nextNodeId: 'nice',
          wordIds: ['dak', 'jat', 'ji', 'saam'],
        },
        {
          id: 'where-good',
          target: '好呀。一、二、三！',
          roman: 'hou2 aa3. jat1, ji6, saam1!',
          english: 'Sure. One, two, three!',
          isAppropriate: true,
          nextNodeId: 'nice',
          wordIds: ['hou', 'jat', 'ji', 'saam'],
        },
        {
          id: 'where-films',
          target: '我唔中意睇戲。',
          roman: 'ngo5 m4 zung1 ji3 tai2 hei3.',
          english: 'I don’t like watching films.',
          isAppropriate: false,
          feedback: 'He only wants the photo taken in front of the cinema! Try 得！一、二、三！ (OK! One, two, three!)',
          wordIds: ['ngo', 'm', 'zungji', 'tai', 'hei'],
        },
      ],
    },
    nice: {
      id: 'nice',
      speakerId: 'stranger-m',
      expression: 'happy',
      line: { target: '影得好靚呀！多謝你！', roman: 'jing2 dak1 hou2 leng3 aa3! do1 ze6 nei5!', english: 'That’s a lovely photo! Thank you!' },
      choices: [
        {
          id: 'nice-welcome',
          target: '唔使客氣！',
          roman: 'm4 sai2 haak3 hei3!',
          english: 'You’re welcome!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['msaihaakhei'],
        },
        {
          id: 'nice-fine',
          target: '冇問題！',
          roman: 'mou5 man6 tai4!',
          english: 'No problem!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['moumantai'],
        },
        {
          id: 'nice-sorry',
          target: '對唔住！',
          roman: 'deoi3 m4 zyu6!',
          english: 'Sorry!',
          isAppropriate: false,
          feedback: 'He’s thanking you, so there’s nothing to be sorry for! Try 唔使客氣！ (You’re welcome!)',
          wordIds: ['deoimzyu'],
        },
      ],
    },
    bye: {
      id: 'bye',
      speakerId: 'stranger-m',
      expression: 'waving',
      line: { target: '好，拜拜！', roman: 'hou2, baai1 baai3!', english: 'OK, bye!' },
      isTerminal: true,
    },
  },
};
