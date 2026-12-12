// What How to play shows, and how its cards look: the tab uses them, and so does a search
import { BookIcon, CoinsIcon, ShuffleIcon, TapIcon } from '@/components/icons';
import { GUIDE_ENTRIES } from '@/rules';
import { PANEL_TITLE } from '@/lib/typography';

export const HOW_TO_PLAY = GUIDE_ENTRIES.filter((e) => e.category === 'howToPlay');

/** The tab's cards, in the order a game goes, each with the rules it holds in the order they are needed */
export const HOW_GROUPS: { title: string; Icon: () => React.JSX.Element; rules: string[] }[] = [
  { title: 'Before you start', Icon: BookIcon, rules: ['agree-house-rules', 'the-tiles', 'seats-and-turns', 'drawing-tiles'] },
  { title: 'On your turn', Icon: TapIcon, rules: ['taking-tiles', 'drawing-bonus-tiles', 'gangs'] },
  { title: 'Winning', Icon: CoinsIcon, rules: ['hand-ends', 'chicken-hand', 'max-tai', 'table-stakes', 'who-pays', 'instant-payouts'] },
  { title: 'Next hand', Icon: ShuffleIcon, rules: ['next-dealer'] },
];

// The same title as a Panel's, so these cards match Table settings
export const HOW_TITLE = `mb-3 flex items-center gap-2.5 ${PANEL_TITLE}`;
