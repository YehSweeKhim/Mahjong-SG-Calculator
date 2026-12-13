import { memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  chiStart,
  declaredSetTiles,
  STANDARD_TILES,
  WIND_LABELS,
  type DeclaredSet,
  type Suit,
  type TileId,
  type Wind,
  capitalise,
  SUIT_NAMES,
} from '@/rules';
import { WithChinese } from '@/components/WithChinese';
import { Panel } from '@/components/layout/Panel';
import { Tile } from '@/components/Tile';
import { TileButton } from './TileButton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { canAdd, canDeclare, copiesUsed, MAX_COPIES, type Rack } from './state/rack';
import { Hint } from './Hint';
import { handAdvice } from './handAdvice';
import { setName } from './setName';

interface Props {
  rack: Rack;
  /** The sets already declared: their tiles count towards the four of a tile */
  sets: DeclaredSet[];
  /** Three of your seat's wind, of the round's, or of any dragon score tai, so those tiles are marked */
  seatWind: Wind;
  roundWind: Wind;
  /** The table plays Men Qing, which taking a discard for a set rules out */
  menQing: boolean;
  /** The table plays Seven Pairs, so five pairs is worth pointing out */
  sevenPairs: boolean;
  /** `source` is the button tapped, which the tile flies from */
  onAdd: (id: TileId, source: HTMLElement) => void;
  onDeclare: (set: DeclaredSet, source: HTMLElement) => void;
}

const ROWS: { suit: Suit; name: string; chinese: string }[] = [
  { suit: 'char', name: SUIT_NAMES.char, chinese: '萬' },
  { suit: 'circle', name: SUIT_NAMES.circle, chinese: '筒' },
  { suit: 'bamboo', name: `${SUIT_NAMES.bamboo}s`, chinese: '索' },
  { suit: 'honour', name: 'Winds & dragons', chinese: '字' },
];

type Mode = 'tile' | DeclaredSet['kind'];

/** What a tap adds: a tile, or a set. The heading says which. */
/** `short` is what a phone shows where the full name won't fit on the row */
const MODES: { value: Mode; tab: string; short?: string; chinese: string; heading: string }[] = [
  { value: 'tile', tab: 'Tile', chinese: '牌', heading: 'Add a Tile (牌)' },
  { value: 'chi', tab: 'Chi', chinese: '吃', heading: 'Add a Chi (吃)' },
  { value: 'pong', tab: 'Pong', chinese: '碰', heading: 'Add a Pong (碰)' },
  { value: 'gang', tab: 'Gang', chinese: '杠', heading: 'Add a Gang (杠)' },
  { value: 'concealedGang', tab: 'Concealed Gang', short: 'Hidden', chinese: '暗杠', heading: 'Add a Concealed Gang (暗杠)' },
];

/** How many tiles a tap on a tile adds, shown while it is previewed: ×3 for a pong, ×4 for a gang */
const SET_SIZE: Partial<Record<Mode, string>> = {
  pong: '×3',
  gang: '×4',
  concealedGang: '×4',
};

/** What the picker adds. It re-renders only when the choice changes, not with every tile added. */
const ModeTabs = memo(function ModeTabs({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <Tabs className="mt-2 w-full" value={mode} onValueChange={(value) => onChange(value as Mode)}>
      {/* Edge to edge, in line with the rows of tiles under it */}
      <TabsList aria-label="What to add" className="w-full justify-between">
        {MODES.map(({ value, tab, short, chinese }) => (
          <TabsTrigger
            key={value}
            value={value}
            className="flex flex-auto items-center justify-center gap-1 px-2.5 py-1.5 text-small max-phone:px-1.5 max-phone:text-caption"
          >
            {/* The Chinese first, as each suit row has it. For the eye only, and dropped where there is no room */}
            <span className="chinese-aligned font-chinese text-foreground max-[380px]:hidden" lang="zh" aria-hidden="true">
              {chinese}
            </span>
            {short ? (
              <>
                <span className="max-tablet:sr-only">{tab}</span>
                <span className="hidden max-tablet:inline" aria-hidden="true">
                  {short}
                </span>
              </>
            ) : (
              tab
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
});

interface PickerTileProps {
  id: TileId;
  mode: Mode;
  label: string;
  enabled: boolean;
  /** A Chi on the previewed tile would add this one */
  lifted: boolean;
  /** Three of it score tai, so it is marked */
  keeper: boolean;
  reminderId: string;
  /** How many a tap adds, while this tile is previewed */
  badge?: string;
  onPick: (id: TileId, mode: Mode, source: HTMLElement) => void;
  onPreview: (id: TileId | null) => void;
}

/**
 * One tile in the picker. It takes only plain values, so a tap that changes one tile's count re-renders that tile and
 * not the other 46: rebuilding them all took longer than a frame, and the tile flying into the rack stuttered.
 */
const PickerTile = memo(function PickerTile({
  id,
  mode,
  label,
  enabled,
  lifted,
  keeper,
  reminderId,
  badge,
  onPick,
  onPreview,
}: PickerTileProps) {
  return (
    <TileButton
      data-lifted={lifted || undefined}
      className="data-[lifted=true]:-translate-y-[3px] data-[lifted=true]:[filter:drop-shadow(var(--drop-shadow-tile-hover))]"
      aria-label={label}
      aria-describedby={keeper ? reminderId : undefined}
      disabled={!enabled}
      onClick={(event) => onPick(id, mode, event.currentTarget)}
      onMouseEnter={() => onPreview(id)}
      onMouseLeave={() => onPreview(null)}
      onFocus={() => onPreview(id)}
      onBlur={() => onPreview(null)}
    >
      <Tile id={id} />
      {keeper && (
        // The same gold dot as on the flowers that score for you
        <span className="absolute top-0.5 left-0.5 size-2 rounded-full bg-gold shadow-[0_0_0_1.5px_var(--paper)]" aria-hidden="true" />
      )}
      {badge && (
        <span
          className="absolute -top-1.75 -right-1.75 h-[20px] min-w-[20px] rounded-full bg-gold px-1 text-center text-caption leading-[20px] font-extrabold text-gold-foreground shadow-[0_0_0_2px_var(--paper)]"
          aria-hidden="true"
        >
          {badge}
        </span>
      )}
    </TileButton>
  );
});

/**
 * Add tiles: one labelled row per suit. In Tile mode a tap adds a tile (a tile greys out once all four are
 * used; a screen reader also hears how many are left); in a set mode it declares a set. Previews replace instructions: a Chi lifts the three tiles it adds,
 * a Pong or Gang shows how many.
 */
export function TilePicker({ rack, sets, seatWind, roundWind, menQing, sevenPairs, onAdd, onDeclare }: Props) {
  const reminderId = useId();
  const keepers = new Set<TileId>([`wind-${seatWind}`, `wind-${roundWind}`, 'dragon-red', 'dragon-green', 'dragon-white']);
  const [mode, setMode] = useState<Mode>('tile');
  const [previewed, setPreviewed] = useState<TileId | null>(null);
  // A tap is handed to the latest handlers, so the buttons can keep the same `onPick` and skip re-rendering with the rest
  const handlers = useRef({ onAdd, onDeclare });
  useEffect(() => {
    handlers.current = { onAdd, onDeclare };
  });
  const pick = useCallback((id: TileId, mode: Mode, source: HTMLElement) => {
    if (mode === 'tile') return handlers.current.onAdd(id, source);
    const tile = mode === 'chi' ? chiStart(id) : id;
    if (tile) handlers.current.onDeclare(mode === 'chi' ? { kind: 'chi', tile } : { kind: mode, tile }, source);
  }, []);
  const { heading } = MODES.find((m) => m.value === mode) ?? MODES[0]!;

  const advice = handAdvice(rack.tiles, sets, sevenPairs);
  // Each way of adding says what a tap does, and what it costs; a single tile has the hand you are close to, or what the dots mean
  const showing = mode === 'tile' ? (advice ? 'advice' : 'keep') : mode;

  // The tiles a Chi on the previewed tile would add
  const lifted = new Set<TileId>();
  const previewStart = mode === 'chi' && previewed ? chiStart(previewed) : undefined;
  if (previewStart) declaredSetTiles({ kind: 'chi', tile: previewStart }).forEach((id) => lifted.add(id));

  return (
    <Panel
      title={heading}
      className="@container"
      // The tabs have a row to themselves. Sharing the heading's, a longer heading pushed them down and the page jumped
      aside={<ModeTabs mode={mode} onChange={setMode} />}
    >
      {ROWS.map(({ suit, name, chinese }) => (
        <div
          className="grid grid-cols-[150px_minmax(0,1fr)] items-center gap-3.5 border-t border-border py-1.5 max-tablet:grid-cols-[minmax(0,1fr)] max-tablet:py-2"
          role="group"
          aria-label={name}
          key={suit}
        >
          <span className="flex items-center gap-2 text-small font-semibold text-muted-foreground max-tablet:hidden" aria-hidden="true">
            <span className="inline-flex size-[26px] items-center justify-center rounded-chip bg-muted font-chinese text-body text-foreground shadow-[inset_0_0_0_1px_var(--line)]">
              {chinese}
            </span>
            {name}
          </span>
          <div
            className={cn(
              // On a phone, inset like the rack's tray, so a ninth of the row is the same width in both
              'hand-tile-size grid gap-1.5 max-tablet:grid-cols-[repeat(9,minmax(0,1fr))] max-tablet:gap-1 max-tablet:px-2.5',
              suit === 'honour' ? 'grid-cols-[repeat(7,minmax(0,var(--tile)))]' : 'grid-cols-[repeat(9,minmax(0,var(--tile)))]',
            )}
          >
            {STANDARD_TILES.filter((t) => t.suit === suit).map((t) => {
              const used = copiesUsed(rack, t.id, sets);
              const left = MAX_COPIES - used;
              // What a tap here does in this mode, and whether it can
              const start = mode === 'chi' ? chiStart(t.id) : undefined;
              const set: DeclaredSet | undefined =
                mode === 'tile' ? undefined : mode === 'chi' ? start && { kind: 'chi', tile: start } : { kind: mode, tile: t.id };
              const enabled = mode === 'tile' ? canAdd(rack, t.id, sets) : set !== undefined && canDeclare(rack, set, sets);
              const label = set
                ? capitalise(setName(set))
                : mode === 'chi'
                  ? `${t.name}, makes no Chi`
                  : `Add ${t.name}${used > 0 ? `, ${left} left` : ''}`;
              return (
                <PickerTile
                  key={t.id}
                  id={t.id}
                  mode={mode}
                  label={label}
                  enabled={enabled}
                  lifted={lifted.has(t.id)}
                  keeper={keepers.has(t.id)}
                  reminderId={reminderId}
                  badge={enabled && previewed === t.id ? SET_SIZE[mode] : undefined}
                  onPick={pick}
                  onPreview={setPreviewed}
                />
              );
            })}
          </div>
        </div>
      ))}
      {/* One line of advice, whichever fits what is being done: what the dot means, the hand you are close to, or
          what claiming a tile costs. All are laid out one on top of another, so changing between them never moves
          what is below */}
      <div className="-mb-2 grid border-t border-border pt-3 *:[grid-area:1/1]">
        <Hint className={cn(showing !== 'keep' && 'invisible')}>
          <span id={reminderId}>
            <WithChinese>{keepReminder(seatWind, roundWind)}</WithChinese>
          </span>
        </Hint>
        {advice && <Hint className={cn(showing !== 'advice' && 'invisible')}>{advice}</Hint>}
        <Hint className={cn(showing !== 'chi' && 'invisible')}>
          <WithChinese>{`Tap the lowest tile of the run you took: a 3 adds 3-4-5.${menQing ? ` ${QING_COST('Chi 吃')}` : ''}`}</WithChinese>
        </Hint>
        <Hint className={cn(showing !== 'pong' && 'invisible')}>
          <WithChinese>{`Tap the tile you made three of.${menQing ? ` ${QING_COST('Pong 碰')}` : ''}`}</WithChinese>
        </Hint>
        <Hint className={cn(showing !== 'gang' && 'invisible')}>
          <WithChinese>
            {`Tap the tile you made four of. Drew all four yourself? Use Concealed Gang 暗杠: it pays double${menQing ? ' and keeps Men Qing 门清.' : '.'}`}
          </WithChinese>
        </Hint>
        <Hint className={cn(showing !== 'concealedGang' && 'invisible')}>
          <WithChinese>{`Tap the tile you drew all four of. It pays double${menQing ? ' and keeps Men Qing 门清.' : '.'}`}</WithChinese>
        </Hint>
      </div>
    </Panel>
  );
}

/** What taking a discard for a set costs, where the table plays Men Qing */
const QING_COST = (set: string) => `A ${set} from a discard rules out Men Qing 门清 (+1 tai).`;

/** What the marked tiles are worth as a Pong. Your seat's wind counts twice when it is the round's too */
function keepReminder(seatWind: Wind, roundWind: Wind): string {
  const wind = (w: Wind) => `${WIND_LABELS[w].name} ${WIND_LABELS[w].chinese}`;
  return seatWind === roundWind
    ? `Marked tiles are worth tai as a Pong 碰 (three of the same): ${wind(seatWind)} gives 2 tai (your seat and the round), a dragon 1 tai.`
    : `Marked tiles are worth tai as a Pong 碰 (three of the same): 1 tai for ${wind(seatWind)} (your seat), ${wind(roundWind)} (the round) or a dragon.`;
}
