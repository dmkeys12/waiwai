import type { ChatLine } from '../types';

/**
 * On a phone call you can ask the caller to say it again or more slowly, by voice or with the buttons.
 * These never count against your stars: asking someone to repeat is a real skill.
 * DRAFT: needs checking by a native speaker.
 */
export type CallHelp = 'again' | 'slow';

export interface CallHelpPhrase extends ChatLine {
  id: string;
  help: CallHelp;
}

/** What the learner can say (the matcher listens for any of these during a call) */
export const CALL_HELP_PHRASES: CallHelpPhrase[] = [
  { id: 'help-huh', help: 'again', cantonese: '吓？', jyutping: 'haa2?', english: 'Huh? / Pardon?' },
  { id: 'help-again', help: 'again', cantonese: '唔該講多次。', jyutping: 'm4 goi1 gong2 do1 ci3.', english: 'Please say it again.' },
  { id: 'help-again-polite', help: 'again', cantonese: '可唔可以講多次呀？', jyutping: 'ho2 m4 ho2 ji5 gong2 do1 ci3 aa3?', english: 'Could you say that again?' },
  { id: 'help-unclear', help: 'again', cantonese: '我聽唔清楚。', jyutping: 'ngo5 teng1 m4 cing1 co2.', english: 'I didn’t catch that.' },
  { id: 'help-slow', help: 'slow', cantonese: '唔該講慢啲。', jyutping: 'm4 goi1 gong2 maan6 di1.', english: 'Please speak more slowly.' },
  { id: 'help-slow-short', help: 'slow', cantonese: '講慢啲。', jyutping: 'gong2 maan6 di1.', english: 'Slower, please.' },
];

/** The ones shown on a call's intro screen */
export const CALL_HELP_SHOWN = ['help-huh', 'help-again', 'help-slow'];

/** What the caller says before repeating themselves */
export const CALLER_REPLIES: Record<CallHelp, ChatLine> = {
  again: { cantonese: '好，我再講一次。', jyutping: 'hou2, ngo5 zoi3 gong2 jat1 ci3.', english: 'OK, I’ll say it again.' },
  slow: { cantonese: '好，我講慢啲。', jyutping: 'hou2, ngo5 gong2 maan6 di1.', english: 'OK, I’ll say it more slowly.' },
};
