import type { CallHelp, CallHelpPhrase } from '@/features/chat/data/callPhrases';
import type { ChatLine } from '@/features/chat/types';

/** How you answer the phone in Japan */
export const CALL_ANSWER: ChatLine = { target: 'もしもし？', roman: 'moshi moshi?', english: 'Hello? (answering the phone)' };

/** What the learner can say on a call (DRAFT: needs checking) */
export const CALL_HELP_PHRASES: CallHelpPhrase[] = [
  { id: 'help-huh', help: 'again', target: 'え？', roman: 'e?', english: 'Huh? / Pardon?' },
  { id: 'help-again', help: 'again', target: 'もう一度お願いします。', roman: 'mō ichido onegai shimasu.', english: 'Once more, please.' },
  { id: 'help-again-say', help: 'again', target: 'もう一度言ってください。', roman: 'mō ichido itte kudasai.', english: 'Please say it again.' },
  { id: 'help-unclear', help: 'again', target: 'すみません、よく聞こえませんでした。', roman: 'sumimasen, yoku kikoemasen deshita.', english: 'Sorry, I didn’t catch that.' },
  { id: 'help-slow', help: 'slow', target: 'ゆっくりお願いします。', roman: 'yukkuri onegai shimasu.', english: 'Slowly, please.' },
  { id: 'help-slow-more', help: 'slow', target: 'もう少しゆっくりお願いします。', roman: 'mō sukoshi yukkuri onegai shimasu.', english: 'A bit slower, please.' },
];

export const CALL_HELP_SHOWN = ['help-huh', 'help-again', 'help-slow'];

export const CALLER_REPLIES: Record<CallHelp, ChatLine> = {
  again: { target: 'はい、もう一度言います。', roman: 'hai, mō ichido iimasu.', english: 'OK, I’ll say it again.' },
  slow: { target: 'はい、ゆっくり言います。', roman: 'hai, yukkuri iimasu.', english: 'OK, I’ll say it slowly.' },
};
