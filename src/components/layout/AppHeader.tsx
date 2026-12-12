import type { ReactNode } from 'react';
import { BrandTile, GearIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { SlidingThumb } from '@/components/SlidingThumb';
import { RED_PACKET } from '@/lib/surfaces';

/** The nav's stakes button: the amount, a divider, then a gear that turns on hover. Filled while Table settings is open. */
const PILL =
  'inline-flex h-[48px] items-center gap-2.5 rounded-full border py-0 desktop:h-[44px] pr-3 pl-3.75 font-display text-label font-extrabold tracking-[-0.01em] whitespace-nowrap tabular-nums max-[420px]:gap-1.5 max-[420px]:pr-2 max-[420px]:pl-2.5 max-[420px]:text-body focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [&>svg]:transition-transform [&>svg]:duration-350 [&>svg]:ease-(--ease) hover:[&>svg]:rotate-45';
const PILL_OFF = 'hover:border-foreground border-input bg-card text-foreground [&>svg]:text-muted-foreground';
const PILL_ON = `border-transparent hover:border-transparent hover:brightness-110 ${RED_PACKET} [&>svg]:text-gold-soft`;

/** On a phone the main nav floats at the bottom of the screen, within thumb's reach. */
const FLOATING_ON_PHONE =
  'max-tablet:fixed max-tablet:bottom-4 max-tablet:left-1/2 max-tablet:z-60 max-tablet:-translate-x-1/2 max-tablet:bg-[color-mix(in_srgb,var(--paper)_88%,transparent)] max-tablet:shadow-float max-tablet:backdrop-blur-[14px]';

const NAV_TABS = [
  { value: 'calculate', label: 'Calculate' },
  { value: 'guide', label: 'Guide' },
] as const;

export type Tab = 'calculate' | 'guide' | 'settings';

interface Props {
  tab: Tab;
  /** The stakes as the button shows them, e.g. "50¢ / $1" */
  stakes: string;
  /** The page has scrolled under the bar, so it gets a shadow */
  scrolled: boolean;
  onShow: (tab: Tab) => void;
  /** The table pill, shown beside the stakes button on the Calculate page only */
  pill: ReactNode;
}

/** The top bar: the logo, the main nav, and, on the right, the table pill and the stakes button that opens Table settings. */
export function AppHeader({ tab, stakes, scrolled, onShow, pill }: Props) {
  return (
    <header
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-45 bg-background transition-shadow duration-200 data-[scrolled=true]:shadow-header"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-6 py-3 max-[420px]:gap-2 max-[420px]:px-2 max-tablet:grid-cols-[auto_1fr] max-tablet:px-3 max-tablet:py-2">
        <button
          type="button"
          className="inline-flex items-center gap-2.5 justify-self-start border-0 bg-transparent p-0 max-[339px]:invisible max-[339px]:w-0"
          onClick={() => onShow('calculate')}
          aria-label="Mahjong SG home"
        >
          <span className="w-8 -rotate-8 [filter:drop-shadow(var(--drop-shadow-logo))] max-tablet:w-[30px] [&>svg]:block [&>svg]:w-full">
            <BrandTile />
          </span>
          <span className="inline-flex items-center gap-1.75 font-display text-[22px] font-extrabold tracking-[-0.025em] whitespace-nowrap max-phone:hidden">
            Mahjong
            {/* A red stamp, like the 胡 seal on a winning tile */}
            <span className="-rotate-4 rounded-chip bg-primary px-1.5 pt-px pb-0.5 text-small tracking-[0.04em] text-cream shadow-stamp">
              SG
            </span>
          </span>
        </button>
        <nav aria-label="Main" className={`relative inline-flex gap-0.5 rounded-full bg-foreground/6 p-1 ${FLOATING_ON_PHONE}`}>
          <SlidingThumb selector='[aria-current="page"]' />
          {NAV_TABS.map(({ value, label }) => (
            <Button
              key={value}
              variant="segment"
              size="pill"
              className="max-tablet:px-5.5 max-tablet:py-2.5 max-tablet:text-label"
              aria-current={tab === value ? 'page' : undefined}
              onClick={() => onShow(value)}
            >
              {label}
            </Button>
          ))}
        </nav>
        <div className="inline-flex items-center gap-2 justify-self-end max-[420px]:gap-1.5">
          {tab === 'calculate' && pill}
          <button
            type="button"
            className={`${PILL} ${tab === 'settings' ? PILL_ON : PILL_OFF}`}
            aria-label={`Stakes ${stakes}. Table settings`}
            title="Stakes & house rules"
            aria-pressed={tab === 'settings'}
            onClick={() => onShow(tab === 'settings' ? 'calculate' : 'settings')}
          >
            <span>{stakes}</span>
            <span className={`h-5 w-px ${tab === 'settings' ? 'bg-gold-soft/40' : 'bg-input'}`} aria-hidden="true" />
            <GearIcon />
          </button>
        </div>
      </div>
    </header>
  );
}
