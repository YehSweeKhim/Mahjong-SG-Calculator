import { useEffect, useRef, useState, type ReactNode } from 'react';
import { WIND_LABELS, WINDS, type Wind } from '@/rules';
import { Button } from '@/components/ui/button';
import { ChevronIcon } from '@/components/icons';
import { Tile } from '@/components/Tile';
import { reducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

/** The dice in the example, and what they add up to: the count that lands on South, as in the steps */
const DICE = [4, 3, 3];
const COUNT = DICE.reduce((sum, die) => sum + die, 0);
/** The dice tumble through these faces and land on the example: one row of faces for each beat */
const ROLL = [[2, 5, 1], [6, 1, 4], [3, 6, 2], DICE];

/** Which of a die's nine places hold a pip, for each face */
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/** Each die lies a little crooked, as thrown */
const TILTS = ['-rotate-6', 'rotate-3', '-rotate-3'];

/** A die, as on a table: ivory, with pips, the 1 and the 4 in red as on Chinese dice */
function Die({ value, tilt }: { value: number; tilt: string }) {
  const red = value === 1 || value === 4;
  return (
    <span
      className={cn(
        'grid size-5.5 grid-cols-3 grid-rows-3 place-items-center rounded-chip bg-cream p-0.75 [filter:drop-shadow(var(--drop-shadow-tile))]',
        tilt,
      )}
    >
      {Array.from({ length: 9 }, (_, place) =>
        PIPS[value]?.includes(place) ? (
          <span key={place} className={cn('rounded-full', red ? 'bg-primary' : 'bg-foreground', value === 1 ? 'size-1.5' : 'size-1')} />
        ) : (
          <span key={place} />
        ),
      )}
    </span>
  );
}

/**
 * The walls, in the order tiles come off them (clockwise, starting with South's, where the count lands). Each is a
 * line of stacks, drawn in that order, so a stack's place in the list is its place in the queue.
 */
const WALL_SHAPES: { wind: Wind; stacks: number; at: string; vertical: boolean }[] = [
  { wind: 'south', stacks: 18, at: 'right-2 top-1/2 -translate-y-1/2 flex-col', vertical: true },
  { wind: 'east', stacks: 19, at: 'bottom-2 left-1/2 -translate-x-1/2 flex-row-reverse', vertical: false },
  { wind: 'north', stacks: 18, at: 'left-2 top-1/2 -translate-y-1/2 flex-col-reverse', vertical: true },
  { wind: 'west', stacks: 19, at: 'top-2 left-1/2 -translate-x-1/2 flex-row', vertical: false },
];
/** The same, with where each wall's first stack falls in the queue: the walls before it, added up */
const WALLS = WALL_SHAPES.map((wall, i) => ({ ...wall, first: WALL_SHAPES.slice(0, i).reduce((sum, w) => sum + w.stacks, 0) }));

/** Where each seat's tile sits: the same clear step in from its wall for all four */
const SEATS: Record<Wind, string> = {
  east: 'bottom-8 left-1/2 -translate-x-1/2',
  south: 'right-8 top-1/2 -translate-y-1/2',
  west: 'top-8 left-1/2 -translate-x-1/2',
  north: 'left-8 top-1/2 -translate-y-1/2',
};

/** Where each seat's count badge sits on its tile: on the side that faces the middle, so the four tiles can sit alike */
const BADGES: Record<Wind, string> = {
  east: 'bottom-full left-1/2 -mb-1 -translate-x-1/2',
  south: 'right-full top-1/2 -mr-1 -translate-y-1/2',
  west: 'top-full left-1/2 -mt-1 -translate-x-1/2',
  north: 'left-full top-1/2 -ml-1 -translate-y-1/2',
};

/** What each step shows, said in words too: the picture is for the eye, and this is what a screen reader hears */
const CAPTIONS = [
  'Three dice: 4 + 3 + 3 = 10.',
  'Counting from East as 1, anticlockwise, 10 lands on South.',
  'Gold: the 10 stacks (2 tiles each) counted from South’s right. Red: where the tiles start.',
  'Each grab is 2 stacks (4 tiles), going clockwise. A seat’s number is its tiles so far.',
  'One more tile each makes 13.',
  'East takes a 14th tile, then throws one away.',
];
export const DEAL_STEPS = CAPTIONS.length;

/** Within a step, the picture plays out in small beats: a count going up, a grab after a grab. Where it starts, ends and how long a beat is */
const START = [0, 1, 0, 0, 0, 0];
const END = [ROLL.length - 1, COUNT, COUNT, 12, 4, 1];
const BEAT_MS = [170, 260, 260, 280, 420, 800];
const at = (list: readonly number[], step: number) => list[step] ?? 0;

/** The stacks that are gone from the wall by now: what has been grabbed, counted from where the tiles start */
const takenStacks = (step: number, beat: number) => (step < 3 ? 0 : step === 3 ? beat * 2 : step === 4 ? 24 + Math.ceil(beat / 2) : 27);

/** The tile East throws away: a real tile, face up and a little crooked, which slides in from East's side as it lands */
function Discard() {
  const tile = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = tile.current;
    if (!el || typeof el.animate !== 'function' || reducedMotion()) return;
    // East is below the middle of the table, so it comes up from there
    el.animate(
      [
        { transform: 'translateY(48px) rotate(0deg) scale(0.7)', opacity: 0 },
        { transform: 'translateY(0) rotate(-8deg) scale(1)', opacity: 1 },
      ],
      { duration: 380, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
    );
  }, []);
  return (
    <>
      <span ref={tile} className="block w-5.5 -rotate-8 [filter:drop-shadow(var(--drop-shadow-tile-hover))]">
        <Tile id="circle-5" />
      </span>
      <span className="text-caption font-bold">Discard</span>
    </>
  );
}

/** A seat: a small ivory wind tile, always the same size. Once tiles are being taken, a round badge on its edge counts them. */
function Seat({ wind, tiles, active }: { wind: Wind; tiles?: number; active: boolean }) {
  return (
    <span
      className={cn(
        'absolute flex h-10 w-10 flex-col items-center justify-center rounded-chip leading-[1.2] [filter:drop-shadow(var(--drop-shadow-tile))] transition-colors duration-200',
        SEATS[wind],
        active ? 'bg-gold text-gold-foreground' : 'bg-cream text-foreground',
      )}
    >
      <span className="chinese-aligned text-lead" lang="zh">
        {WIND_LABELS[wind].chinese}
      </span>
      <span className="text-caption font-bold">{WIND_LABELS[wind].name}</span>
      {tiles !== undefined && (
        <span
          className={cn(
            'absolute flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-caption font-bold text-primary-foreground tabular-nums',
            BADGES[wind],
          )}
        >
          {tiles}
        </span>
      )}
    </span>
  );
}

/** One step of the deal, drawn from above. Remounted for each step, so each one plays from its start. */
function Scene({ step }: { step: number }) {
  const [beat, setBeat] = useState(reducedMotion() ? at(END, step) : at(START, step));
  useEffect(() => {
    if (beat >= at(END, step)) return;
    const timer = setTimeout(() => setBeat(beat + 1), at(BEAT_MS, step));
    return () => clearTimeout(timer);
  }, [step, beat]);

  const grabs = step === 3 ? beat : step > 3 ? 12 : 0;
  const singles = step === 4 ? beat : step > 4 ? 4 : 0;
  // Tiles each seat holds: four per grab it has had, then one more, and East's extra
  const held = WINDS.map(
    (_, seat) =>
      4 * (Math.floor(grabs / 4) + (seat < grabs % 4 ? 1 : 0)) +
      (seat < singles ? 1 : 0) +
      (step === 5 && seat === 0 && beat === 0 ? 1 : 0),
  );
  // The seat the picture is about right now: where the count is, or who is taking
  const lastToTake = beat > 0 ? (beat - 1) % 4 : -1;
  const spotlight = [-1, lastToTake, 1, lastToTake, lastToTake, 0][step];
  const taken = takenStacks(step, beat);
  const counted = step === 2 ? beat : 0;

  return (
    <span
      aria-hidden="true"
      className="relative block size-60 rounded-card bg-[radial-gradient(circle,var(--jade-lift)_0%,var(--jade)_75%)] text-cream shadow-felt"
    >
      {WALLS.map(({ wind, stacks, first, at: place, vertical }) => (
        <span key={wind} className={cn('absolute flex gap-px [filter:drop-shadow(var(--drop-shadow-wall))]', place)}>
          {Array.from({ length: stacks }, (_, i) => {
            const index = first + i;
            return (
              <span
                key={index}
                className={cn(
                  'rounded-xs transition-opacity duration-200',
                  vertical ? 'h-2 w-3' : 'h-3 w-2',
                  index < counted ? 'bg-gold' : step === 2 && counted === COUNT && index === COUNT ? 'bg-primary' : 'bg-cream',
                  index >= COUNT && index < COUNT + taken && 'opacity-15',
                )}
              />
            );
          })}
        </span>
      ))}
      {WINDS.map((wind, seat) => (
        <Seat key={wind} wind={wind} tiles={step >= 3 ? held[seat] : undefined} active={spotlight === seat} />
      ))}
      {/* The middle of the table holds one small thing at a time */}
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center">
        {step === 0 && (
          <>
            <span className="flex gap-1">
              {(ROLL[beat] ?? DICE).map((face, i) => (
                <Die key={i} value={face} tilt={TILTS[i] ?? ''} />
              ))}
            </span>
            {/* The total waits for the dice to land, but keeps its room, so nothing moves */}
            <span className={cn('text-small font-bold tabular-nums', beat < at(END, 0) && 'invisible')}>= {COUNT}</span>
          </>
        )}
        {step === 1 && (
          // The way the count goes, as in the table picture at Setting up
          <svg
            viewBox="0 0 48 48"
            className="absolute size-20 text-gold-soft/50"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M24 38A14 14 0 1 0 10 24" />
            <path d="m4 18 6 7 7-6" />
          </svg>
        )}
        {(step === 1 || step === 2) && <span className="font-display text-lead font-bold tabular-nums">{beat}</span>}
        {step === 5 && beat > 0 && <Discard />}
      </span>
    </span>
  );
}

/**
 * Drawing your tiles, step by step: the table from above, with the dice, the count, the cut and each grab of tiles.
 * The picture stays where it is, with its arrows under it, and `children` (the list of steps, which is the description)
 * sit beside it, or under it on a phone. `step` is chosen from outside, so the list can mark the step shown.
 */
export function DealPicture({ step, onStep, children }: { step: number; onStep: (step: number) => void; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label="Drawing your tiles, step by step"
      className="grid w-full gap-x-6 gap-y-3 @lg:grid-cols-[15rem_minmax(0,1fr)] @lg:grid-rows-[auto_auto_1fr]"
    >
      {/* The picture is for the eye, so what it shows is also said here, for a screen reader */}
      <p aria-live="polite" className="sr-only">
        {CAPTIONS[step]}
      </p>
      <div className="@lg:col-start-1 @lg:row-start-1">
        <Scene key={step} step={step} />
      </div>
      <div className="flex w-60 max-w-full flex-col gap-2 @lg:col-start-1 @lg:row-start-2">
        <span className="flex items-center justify-between">
          <Button
            variant="raised"
            size="icon"
            className="size-8"
            aria-label="Previous step"
            disabled={step === 0}
            onClick={() => onStep(step - 1)}
          >
            <span className="flex rotate-90">
              <ChevronIcon />
            </span>
          </Button>
          <span className="text-small font-bold text-foreground">
            Step {step + 1} of {DEAL_STEPS}
          </span>
          <Button
            variant="raised"
            size="icon"
            className="size-8"
            aria-label="Next step"
            disabled={step === DEAL_STEPS - 1}
            onClick={() => onStep(step + 1)}
          >
            <span className="flex -rotate-90">
              <ChevronIcon />
            </span>
          </Button>
        </span>
        {/* What the colours mean, while they are in use. The row is always there, so nothing moves */}
        <span className={cn('flex items-center justify-center gap-3 text-caption text-muted-foreground', step !== 2 && 'invisible')}>
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-gold" aria-hidden="true" />
            counted
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            tiles start here
          </span>
        </span>
      </div>
      <div className="@lg:col-start-2 @lg:row-span-3 @lg:row-start-1 @lg:self-start">{children}</div>
    </div>
  );
}
