import { memo, useCallback, useEffect, useRef } from 'react';
import { WINDS, BONUS_TILES, bonusTileInfo, scoresForSeat, type BonusTileId, type BonusTileInfo, type Wind } from '@/rules';
import { WithChinese } from '@/components/WithChinese';
import { Hint } from './Hint';
import { Panel } from '@/components/layout/Panel';
import { SwitchRow } from './SwitchRow';
import { Tile } from '@/components/Tile';
import { TILE_GLOW, TileButton } from './TileButton';
import { cn } from '@/lib/utils';
import type { BonusState } from './state/history';

interface Props {
  bonus: BonusState;
  seatWind: Wind;
  /** The table plays An Yao 2×, so say whether the bonus tiles were held in the starting tiles */
  anYao: boolean;
  /** The sets so far look like Ping Hu, which any flower or animal spoils */
  chasingPingHu: boolean;
  /** `source` is the button tapped, where an instant payout's coins start */
  onToggle: (id: BonusTileId, source: HTMLElement) => void;
  onHeldAtStartChange: (on: boolean) => void;
  onRobbedFlowerChange: (on: boolean) => void;
}

interface BonusTileProps {
  info: BonusTileInfo;
  held: boolean;
  /** It scores for your seat, so it has the gold dot */
  scores: boolean;
  onToggle: (id: BonusTileId, source: HTMLElement) => void;
}

/** One flower or animal. It takes plain values, so tapping one re-renders it alone and not all twelve. */
const BonusTile = memo(function BonusTile({ info: { id, name, kind, chinese }, held, scores, onToggle }: BonusTileProps) {
  return (
    <div className="flex w-(--tile) flex-col items-center gap-1 max-tablet:w-[calc((100%-32px)/9)]">
      <TileButton
        className={cn(held && TILE_GLOW)}
        aria-pressed={held}
        aria-label={`${kind === 'flower' ? `${name} flower` : name}${scores ? ', scores for you' : ''}`}
        onClick={(event) => {
          onToggle(id, event.currentTarget);
        }}
      >
        <Tile id={id} />
        {scores && (
          <span className="absolute top-0.5 left-0.5 size-2 rounded-full bg-gold shadow-[0_0_0_1.5px_var(--paper)]" aria-hidden="true" />
        )}
        {held && (
          <span
            className="absolute -top-1.25 -right-1.25 inline-flex size-[18px] items-center justify-center rounded-full bg-gold text-caption leading-none font-extrabold text-gold-foreground shadow-[0_0_0_2px_var(--paper)]"
            aria-hidden="true"
          >
            ✓
          </span>
        )}
      </TileButton>
      {chinese && (
        // The animal art has no words on it, so each animal is named in English and Chinese
        <span
          className="text-center text-[9.5px] leading-[1.15] font-semibold text-muted-foreground max-tablet:text-[8.5px]"
          aria-hidden="true"
        >
          {name}
          <span className="block text-[10.5px] font-medium">{chinese}</span>
        </span>
      )}
    </div>
  );
});

/**
 * Flowers & animals: the 12 bonus tiles, tapped to hold. A gold dot marks the ones that score for your seat;
 * a held tile lifts with a gold glow and a check. Two switches appear only when they matter.
 */
export function BonusTiles({ bonus, seatWind, anYao, chasingPingHu, onToggle, onHeldAtStartChange, onRobbedFlowerChange }: Props) {
  // A tap goes to the latest handler, so the tiles can keep the same `onToggle` and skip re-rendering with the rest
  const latest = useRef(onToggle);
  useEffect(() => {
    latest.current = onToggle;
  });
  const toggle = useCallback((id: BonusTileId, source: HTMLElement) => latest.current(id, source), []);
  const flowers = bonus.tiles.filter((id) => bonusTileInfo(id).kind === 'flower').length;
  const flowerTiles = BONUS_TILES.filter((t) => t.kind === 'flower');
  const animalTiles = BONUS_TILES.filter((t) => t.kind === 'animal');
  const tile = (info: BonusTileInfo) => (
    <BonusTile key={info.id} info={info} held={bonus.tiles.includes(info.id)} scores={scoresForSeat(info.id, seatWind)} onToggle={toggle} />
  );
  return (
    <Panel
      title="Flowers & animals"
      className="@container"
      aside={
        <span className="ml-auto inline-flex items-center gap-1.5 text-caption text-muted-foreground">
          <span className="size-2 rounded-full bg-gold" aria-hidden="true" />
          Scores for you
        </span>
      }
    >
      {/* Each tile is the width of one in Your hand and Add tiles (a ninth of the row on a phone); twelve tiles wrap onto a second row there */}
      <div className="hand-tile-size flex flex-wrap gap-x-2.5 gap-y-1.5 pt-1 max-tablet:gap-y-3 max-tablet:px-2.5">
        {/* On a phone the animals' names are wider than a tile, so they get a row of their own with room between them.
            Wider up, the groups step aside (`contents`) and all twelve tiles wrap in one row, as before */}
        <div
          data-bonus-group="flowers"
          className="contents max-tablet:flex max-tablet:w-full max-tablet:flex-wrap max-tablet:gap-x-1 max-tablet:gap-y-3"
        >
          {flowerTiles.map(tile)}
        </div>
        <div data-bonus-group="animals" className="contents max-tablet:flex max-tablet:w-full max-tablet:gap-x-3.5">
          {animalTiles.map(tile)}
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-1.5">
        <Hint>
          Paid instantly: both flowers numbered {WINDS.indexOf(seatWind) + 1} (your seat’s number), all four flowers of one colour, cat with
          rat, or rooster with centipede
        </Hint>
        {chasingPingHu && bonus.tiles.length > 0 && (
          <Hint>
            <WithChinese>Any flower or animal drops Ping Hu (平胡) from 4 tai to 1</WithChinese>
          </Hint>
        )}
      </div>
      {anYao && bonus.tiles.length > 0 && (
        <SwitchRow
          label="Held in my starting tiles (An Yao 暗咬 2×)"
          description="Were these in your starting tiles (the tiles you were dealt, before replacing any flowers or animals)? If so, switch on, and their instant payouts double"
          checked={bonus.heldAtStart}
          onChange={onHeldAtStartChange}
        />
      )}
      {flowers === 7 && (
        <SwitchRow
          label="I robbed the eighth flower"
          description="Got 7 flowers and took the eighth from someone else? You win instantly"
          checked={bonus.robbedFlower}
          onChange={onRobbedFlowerChange}
        />
      )}
    </Panel>
  );
}
