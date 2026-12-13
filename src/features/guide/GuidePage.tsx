import { withoutBold } from '@/components/WithChinese';
import { useEffect, useRef, useState } from 'react';
import { type HouseRules, guideEntry, WAYS_TO_WIN, type GuideCategory, type GuideEntry, type GuideExample } from '@/rules';
import { PageHeader } from '@/components/layout/PageHeader';
import { BookIcon, CloseIcon, SearchIcon, TapIcon } from '@/components/icons';
import { IconBadge } from '@/components/IconBadge';
import { Accordion } from '@/components/ui/accordion';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GoButton, type Action } from '@/components/GoButton';
import { GuideRow } from './GuideRow';
import { HowToLine } from './how-to-play/HowToLine';
import { HowToPlay } from './how-to-play/HowToPlay';
import { HOW_TITLE, HOW_TO_PLAY } from './how-to-play/howToPlayContent';
import { bringIn, glideTo } from '@/lib/motion';
import { PANEL, PANEL_PADDING } from '@/lib/surfaces';
import { cn } from '@/lib/utils';

type Section = 'ways' | 'howToPlay';
type Filter = 'all' | Extract<GuideCategory, 'winning' | 'bonus' | 'instant'>;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'winning', label: 'Winning hands' },
  { value: 'bonus', label: 'Bonus tai' },
  { value: 'instant', label: 'Paid instantly' },
];

/** The ways to win that are house rules, and the switch each one has in Table settings */
const SWITCHES: Partial<Record<string, keyof HouseRules>> = { 'seven-pairs': 'sevenPairs', 'men-qing': 'menQing' };

interface Props {
  /** The rule to open on, from a Why? or See rule link, or a See also: its row is expanded, highlighted and scrolled to. A rule folded into another card opens that card */
  focusRuleId?: string;
  /** Counts every tap on a link, so that a tap on the card already marked is still answered */
  focusTaps?: number;
  /** Open another card, from a See also: the Guide starts again on it, in whichever tab it is */
  onOpenRule: (ruleId: string) => void;
  /** Fill the calculator with an entry's example hand */
  onLoad: (example: GuideExample) => void;
  /** Open Table settings, at the setting a button is about: 'taiLimit', 'stakes' or 'shooterPay', or at the top */
  onOpenSettings: (setting?: string) => void;
  onOpenQuickTai: () => void;
  /** Which house rules your table plays, so a card can say when its rule is off */
  houseRules: HouseRules;
}

/**
 * The Guide, in two tabs: Ways to win, every way to earn tai, filtered by kind, each row opening to how it
 * scores; and How to play, the few things to know before the first hand, as plain text.
 */
export function GuidePage({ focusRuleId: asked, focusTaps = 0, onOpenRule, onLoad, onOpenSettings, onOpenQuickTai, houseRules }: Props) {
  // What a card took in answers to the card's own id
  const focusRuleId = asked ? guideEntry(asked)?.ruleId : undefined;
  // A link to a line in How to play opens on that tab; everything else on Ways to win, which gets looked up most
  const sectionOf = (ruleId: string | undefined): Section => (HOW_TO_PLAY.some((e) => e.ruleId === ruleId) ? 'howToPlay' : 'ways');
  const [section, setSection] = useState<Section>(() => sectionOf(focusRuleId));
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<string[]>(focusRuleId ? [focusRuleId] : []);
  // null: the search is shut, just its icon
  const [query, setQuery] = useState<string | null>(null);
  // A link to another card is followed where the reader is, not by building the page again: its tab, then the card
  // opens and is marked, and the page glides to it. What was open stays open.
  const followKey = `${focusRuleId ?? ''}:${focusTaps}`;
  const [followed, setFollowed] = useState(followKey);
  if (followKey !== followed) {
    setFollowed(followKey);
    if (focusRuleId) {
      setSection(sectionOf(focusRuleId));
      setFilter('all');
      setQuery(null);
      setOpen((ids) => (ids.includes(focusRuleId) ? ids : [...ids, focusRuleId]));
    }
  }
  const searchButton = useRef<HTMLButtonElement>(null);
  const closeSearch = () => {
    setQuery(null);
    // after the icon is back on the page
    requestAnimationFrame(() => searchButton.current?.focus());
  };
  // Once the tab and the card are in place, glide to it: to the top of a card, which stays put as it opens below, and to the
  // middle of a short line. Each tap does it, including a tap on the card that is already marked.
  useEffect(() => {
    if (!focusRuleId) return;
    const target = document.querySelector<HTMLElement>(`[data-rule-id="${focusRuleId}"]`);
    if (target) glideTo(target, HOW_TO_PLAY.some((e) => e.ruleId === focusRuleId) ? 'centre' : 'top');
  }, [focusRuleId, focusTaps]);
  const words = query?.trim() ?? '';
  // What is named for the words comes first; what only mentions them is kept apart, so it isn't taken for it
  const results = (rank: Match) => ({
    ways: WAYS_TO_WIN.filter((e) => match(e, words) === rank),
    howTo: HOW_TO_PLAY.filter((e) => match(e, words) === rank),
  });
  const found = words
    ? [
        { title: 'Matches', ...results('name') },
        { title: `Also mention “${words}”`, ...results('mention') },
      ].filter((g) => g.ways.length + g.howTo.length > 0)
    : undefined;
  const total = found?.reduce((sum, g) => sum + g.ways.length + g.howTo.length, 0) ?? 0;
  // Where a line tells you to go and do something, a button that takes you there
  const actions: Record<string, Action> = {
    'agree-house-rules': { label: 'Open Table settings', go: () => onOpenSettings() },
    'max-tai': { label: 'Set your tai limit', go: () => onOpenSettings('taiLimit') },
    'table-stakes': { label: 'Set your stakes', go: () => onOpenSettings('stakes') },
    'who-pays': { label: 'Set who pays', go: () => onOpenSettings('shooterPay') },
    'instant-payouts': { label: 'Try it in Quick tai', go: onOpenQuickTai },
  };
  const card = (entry: GuideEntry) => (
    <GuideRow
      key={entry.ruleId}
      entry={entry}
      highlighted={entry.ruleId === focusRuleId}
      onToggle={() => setOpen((ids) => (ids.includes(entry.ruleId) ? ids.filter((id) => id !== entry.ruleId) : [...ids, entry.ruleId]))}
      onLoad={onLoad}
      onOpenRule={onOpenRule}
      switchedOff={SWITCHES[entry.ruleId] !== undefined && !houseRules[SWITCHES[entry.ruleId]!]}
    />
  );
  const entries = WAYS_TO_WIN.filter((e) => filter === 'all' || e.category === filter);

  return (
    <>
      <PageHeader
        title="Guide"
        lede={
          <>
            New to Singapore mahjong? Start with{' '}
            {/* Looks like the link it is, in a calm green (red reads as a warning), and takes you there */}
            <button
              type="button"
              className="cursor-pointer border-0 bg-transparent p-0 [font-size:inherit] font-bold text-success underline decoration-success/35 decoration-2 underline-offset-[5px] hover:decoration-success focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
              onClick={() => setSection('howToPlay')}
            >
              How to play
            </button>
            .
          </>
        }
      />
      {/* One row: the two tabs and a search icon, which opens into a box in their place */}
      <div className="flex min-h-[52px] max-w-[480px] items-center gap-2">
        {query === null ? (
          <>
            <Tabs
              className="min-w-0 flex-1"
              value={section}
              onValueChange={(value) => bringIn(() => setSection(value as Section), '[data-guide-body] > *')}
            >
              <TabsList aria-label="Guide" className="grid w-full grid-cols-2">
                <TabsTrigger value="ways" className="py-2.5 text-label">
                  Ways to win
                </TabsTrigger>
                <TabsTrigger value="howToPlay" className="py-2.5 text-label">
                  How to play
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <button
              ref={searchButton}
              type="button"
              className={ROUND}
              aria-label="Search the guide"
              title="Search the guide"
              onClick={() => bringIn(() => setQuery(''), '[data-search-box]')}
            >
              <SearchIcon />
            </button>
          </>
        ) : (
          <>
            <div
              data-search-box
              className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-input bg-card px-4 text-muted-foreground focus-within:border-foreground focus-within:shadow-focus"
            >
              <SearchIcon />
              <input
                type="search"
                // 16px, or an iPhone zooms the page in on focus
                // No native search styling, which pads the text differently in each browser; the app's own font
                className="min-w-0 flex-1 appearance-none border-0 bg-transparent py-0 pr-0 pl-0.5 font-ui text-lead text-foreground caret-success outline-none [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
                aria-label="Search the guide"
                // The leading space keeps the blinking cursor off the first letter
                placeholder={'\u2002Try “flower” or 平胡'}
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => event.key === 'Escape' && closeSearch()}
              />
            </div>
            <button type="button" className={ROUND} aria-label="Close search" title="Close search" onClick={closeSearch}>
              <CloseIcon />
            </button>
          </>
        )}
      </div>
      <div data-guide-body>
        {found ? (
          <div className="mt-4">
            <p className="sr-only" aria-live="polite">
              {total ? `${total} found` : ''}
            </p>
            {total === 0 && (
              <>
                <p className="mb-3 text-small text-muted-foreground" aria-live="polite">{`Nothing found for “${words}”.`}</p>
                <GoButton label="Clear search" go={() => setQuery('')} />
              </>
            )}
            {found.map(({ title, ways, howTo }) => (
              <div role="group" aria-label={title} className="mb-6" key={title}>
                <h2 className="mb-2.5 text-small font-bold text-muted-foreground">
                  {title} ({ways.length + howTo.length})
                </h2>
                <Accordion value={open} onValueChange={setOpen} multiple className="gap-2.5">
                  {ways.map(card)}
                </Accordion>
                {howTo.length > 0 && (
                  <section aria-label="How to play" className={cn(PANEL, PANEL_PADDING, 'mt-3 text-body leading-[1.5]')}>
                    <h3 className={HOW_TITLE}>
                      <IconBadge>
                        <BookIcon />
                      </IconBadge>
                      How to play
                    </h3>
                    <ul className="m-0 flex flex-col gap-2.5 p-0">
                      {howTo.map((entry) => (
                        <HowToLine
                          key={entry.ruleId}
                          entry={entry}
                          highlighted={false}
                          action={actions[entry.ruleId]}
                          onOpenRule={onOpenRule}
                        />
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            ))}
          </div>
        ) : section === 'howToPlay' ? (
          <HowToPlay focusRuleId={focusRuleId} actions={actions} onOpenRule={onOpenRule} />
        ) : (
          <>
            {/* What a card is for isn't obvious from looking at it, so say so, with the button's own name */}
            <div className="mt-4 mb-3 flex max-w-[520px] items-center gap-3 rounded-card bg-success/10 px-3.5 py-3 text-body leading-[1.4]">
              <span className="shrink-0 text-success">
                <TapIcon />
              </span>
              <p>
                <strong className="block font-bold">Tap a card to see more.</strong>
                <span className="text-muted-foreground">
                  Press <strong className="font-bold">Load in calculator</strong> inside to see what that hand pays.
                </span>
              </p>
            </div>
            <Tabs
              value={filter}
              onValueChange={(value) => bringIn(() => setFilter(value as Filter), '[data-guide-body] [data-slot="accordion-item"]')}
            >
              <TabsList aria-label="Show" className="max-w-full flex-wrap rounded-panel-compact">
                {FILTERS.map(({ value, label }) => (
                  <TabsTrigger key={value} value={value} className="py-1.5 text-small">
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Accordion value={open} onValueChange={setOpen} multiple className="mt-4 gap-2.5">
              {entries.map(card)}
            </Accordion>
          </>
        )}
      </div>
    </>
  );
}

/** The round button for search and its ✕ */
const ROUND =
  'inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-card text-foreground hover:border-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring';

type Match = 'name' | 'mention' | undefined;

/**
 * How an entry matches what was typed, as one phrase: in its name, Chinese or tai badge, or only somewhere in
 * what is written about it. Spaces are ignored, so "pinghu" finds Ping Hu.
 */
function match(
  { name, alsoCalled = [], localTerm, badge, summary, note, mustKnow, howToGet, watchOut, tips = [], steps = [], ways = [] }: GuideEntry,
  words: string,
): Match {
  const squash = (text: string) => withoutBold(text).toLowerCase().replace(/\s+/g, '');
  const wanted = squash(words);
  if ([name, ...alsoCalled, localTerm ?? '', badge].some((text) => squash(text).includes(wanted))) return 'name';
  const written = [
    summary,
    note ?? '',
    mustKnow ?? '',
    howToGet ?? '',
    watchOut,
    ...tips,
    ...[...steps, ...ways].flatMap((w) => [w.title, w.text]),
  ];
  if (written.some((text) => squash(text).includes(wanted))) return 'mention';
  return undefined;
}
