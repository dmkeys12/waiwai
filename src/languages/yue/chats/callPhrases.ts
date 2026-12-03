import type { CallHelp, CallHelpPhrase } from '@/features/chat/data/callPhrases';
import type { ChatLine } from '@/features/chat/types';

/** How you answer the phone in Hong Kong: 喂？ (wai2), which is also how WaiWai got its name */
export const CALL_ANSWER: ChatLine = { target: '喂？', roman: 'wai2?', english: 'Hello? (answering the phone)' };

/** What the learner can say (the matcher listens for any of these during a call) */
export const CALL_HELP_PHRASES: CallHelpPhrase[] = [
  { id: 'help-huh', help: 'again', target: '吓？', roman: 'haa2?', english: 'Huh? / Pardon?' },
  { id: 'help-again', help: 'again', target: '唔該講多次。', roman: 'm4 goi1 gong2 do1 ci3.', english: 'Please say it again.' },
  { id: 'help-again-polite', help: 'again', target: '可唔可以講多次呀？', roman: 'ho2 m4 ho2 ji5 gong2 do1 ci3 aa3?', english: 'Could you say that again?' },
  { id: 'help-unclear', help: 'again', target: '我聽唔清楚。', roman: 'ngo5 teng1 m4 cing1 co2.', english: 'I didn’t catch that.' },
  { id: 'help-slow', help: 'slow', target: '唔該講慢啲。', roman: 'm4 goi1 gong2 maan6 di1.', english: 'Please speak more slowly.' },
  { id: 'help-slow-short', help: 'slow', target: '講慢啲。', roman: 'gong2 maan6 di1.', english: 'Slower, please.' },
];

/** The ones shown on a call's intro screen */
export const CALL_HELP_SHOWN = ['help-huh', 'help-again', 'help-slow'];

/** What the caller says before repeating themselves */
export const CALLER_REPLIES: Record<CallHelp, ChatLine> = {
  again: { target: '好，我再講一次。', roman: 'hou2, ngo5 zoi3 gong2 jat1 ci3.', english: 'OK, I’ll say it again.' },
  slow: { target: '好，我講慢啲。', roman: 'hou2, ngo5 gong2 maan6 di1.', english: 'OK, I’ll say it more slowly.' },
};
