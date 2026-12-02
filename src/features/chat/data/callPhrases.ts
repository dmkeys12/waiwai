import { lang, liveList, liveRecord } from '@/languages';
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

/** What the learner can say (the matcher listens for any of these during a call), from the language's pack */
export const CALL_HELP_PHRASES: CallHelpPhrase[] = liveList(() => lang().content.calls.phrases);

/** The ones shown on a call's intro screen */
export const CALL_HELP_SHOWN: string[] = liveList(() => lang().content.calls.shown);

/** What the caller says before repeating themselves */
export const CALLER_REPLIES: Record<CallHelp, ChatLine> = liveRecord(() => lang().content.calls.replies);
