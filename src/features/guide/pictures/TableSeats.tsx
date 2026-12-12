import { WIND_LABELS, WINDS } from '@/rules';
import { cn } from '@/lib/utils';

/** The four chairs looking down on the table, East's at the bottom and then anticlockwise, which is the way play goes */
const CHAIRS = ['col-start-2 row-start-3', 'col-start-3 row-start-2', 'col-start-2 row-start-1', 'col-start-1 row-start-2'];

/** The wall in front of each chair, in the same order: where it lies on the felt and how many tiles long it is */
const WALLS = [
  { at: 'bottom-2 left-1/2 -translate-x-1/2 flex-col-reverse', long: 19, upright: false },
  { at: 'right-2 top-1/2 -translate-y-1/2 flex-row-reverse', long: 18, upright: true },
  { at: 'top-2 left-1/2 -translate-x-1/2 flex-col', long: 19, upright: false },
  { at: 'left-2 top-1/2 -translate-y-1/2 flex-row', long: 18, upright: true },
];

/** A wall: ivory tiles side by side, with a line of shade between each */
const TILES_ACROSS = 'bg-[repeating-linear-gradient(to_right,var(--cream)_0_5px,transparent_5px_6.5px)]';
const TILES_DOWN = 'bg-[repeating-linear-gradient(to_bottom,var(--cream)_0_5px,transparent_5px_6.5px)]';

/** The table from above: who sits where, who deals, how long each wall is and which way the turns go */
export function TableSeats() {
  return (
    <span
      role="img"
      aria-label="The table from above: East, the dealer, with South on their right, West opposite and North on their left. East and West build walls 19 tiles long, South and North 18. Turns go anticlockwise."
      className="grid w-fit grid-cols-[52px_148px_52px] place-items-center gap-2"
    >
      {WINDS.map((wind, i) => (
        <span
          key={wind}
          className={cn(
            'flex w-[52px] flex-col items-center rounded-box py-1 leading-[1.25]',
            CHAIRS[i],
            wind === 'east'
              ? 'bg-gold text-gold-foreground shadow-surface'
              : 'bg-card text-foreground shadow-[inset_0_0_0_1px_var(--line-2)]',
          )}
        >
          <span className="chinese-aligned text-lead" lang="zh">
            {WIND_LABELS[wind].chinese}
          </span>
          <span className="text-caption font-bold">{WIND_LABELS[wind].name}</span>
          {/* Said as well as shown in gold */}
          {wind === 'east' && <span className="text-caption font-semibold">Dealer</span>}
        </span>
      ))}
      {/* The felt: a wall along each side, labelled with its length, around the way the turns go */}
      <span className="relative col-start-2 row-start-2 flex size-[148px] items-center justify-center rounded-card bg-[radial-gradient(circle,var(--jade-lift)_0%,var(--jade)_75%)] text-cream shadow-felt">
        {WALLS.map(({ at, long, upright }) => (
          <span key={at} className={cn('absolute flex items-center gap-1', at)}>
            <span
              className={cn(
                'rounded-xs [filter:drop-shadow(var(--drop-shadow-wall))]',
                upright ? cn('h-[76px] w-2.5', TILES_DOWN) : cn('h-2.5 w-[76px]', TILES_ACROSS),
              )}
            />
            <span className="text-caption leading-none font-bold tabular-nums">{long}</span>
          </span>
        ))}
        <svg
          viewBox="0 0 48 48"
          className="size-9 text-gold-soft"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Three quarters of a circle drawn anticlockwise, from the bottom round to the left, then its arrowhead */}
          <path d="M24 38A14 14 0 1 0 10 24" />
          <path d="m4 18 6 7 7-6" />
        </svg>
      </span>
    </span>
  );
}
