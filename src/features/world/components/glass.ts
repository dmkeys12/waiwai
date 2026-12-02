/**
 * The look of World's inside pages (a place, its conversations and how they went): the painting melts into the
 * page, and your side sits on it as panes of glass. The words, their Jyutping and the English each have a colour.
 */
export interface Glass {
  /** The page, which the painting fades into */
  page: string;
  card: string;
  /** A hairline between things */
  line: string;
  edge: string;
  text: string;
  jyutping: string;
  english: string;
  icon: string;
  gold: string;
  /** Behind a small round button */
  button: string;
}

const LOOKS: Record<'light' | 'dark', Glass> = {
  light: { page: '#FBF1E4', card: '#FFFDF9', line: '#DCD0BF', edge: '#EDE2D2', text: '#22302F', jyutping: '#0A6C65', english: '#6A5A4A', icon: '#4E6663', gold: '#8F5C08', button: '#E4F0EC' },
  dark: { page: '#18242B', card: '#263B44', line: '#3C525A', edge: '#263B44', text: '#FFFFFF', jyutping: '#A6E3E6', english: '#F3E3C7', icon: '#DCE6E6', gold: '#F0CB84', button: '#34505A' },
};

export const glassFor = (scheme: 'light' | 'dark'): Glass => LOOKS[scheme];
