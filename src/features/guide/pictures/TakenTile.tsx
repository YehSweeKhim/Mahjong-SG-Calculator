import type { TileId } from '@/rules';
import { Tile } from '@/components/Tile';
import { GUIDE_TILE } from './guideTileSize';

/** The tiles you hold, and the one that joins them: for each way of getting a tile */
const TAKES: Record<string, { held: TileId[]; taken: TileId; label: string }> = {
  'taking-chi': { held: ['bamboo-3', 'bamboo-4'], taken: 'bamboo-5', label: 'You hold 3 and 4 Bamboo, and take a thrown 5 Bamboo' },
  'taking-win': { held: ['wind-east'], taken: 'wind-east', label: 'You hold one East wind, and take a thrown East wind to win' },
  'taking-pong': { held: ['circle-8', 'circle-8'], taken: 'circle-8', label: 'You hold two 8 Circles, and take a thrown 8 Circles' },
};

/** A set coming together: your tiles, plus the thrown one in a gold ring */
export function TakenTile({ id }: { id: string }) {
  const take = TAKES[id];
  if (!take) return null;
  const { held, taken, label } = take;
  return (
    <span role="img" aria-label={label} className="mt-2 flex items-center gap-2">
      <span className="flex gap-px">
        {held.map((tile, i) => (
          <span className={GUIDE_TILE} key={i}>
            <Tile id={tile} />
          </span>
        ))}
      </span>
      <span className="text-lead font-bold text-muted-foreground" aria-hidden="true">
        +
      </span>
      <span className="flex rounded-chip p-0.75 ring-2 ring-gold">
        <span className={GUIDE_TILE}>
          <Tile id={taken} />
        </span>
      </span>
    </span>
  );
}
