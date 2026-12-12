// The 34 standard Singapore Mahjong tiles: ids, suits, ranks and the names players use.

export type Wind = 'east' | 'south' | 'west' | 'north';

/** Winds in seat order: 1 = East, 2 = South, 3 = West, 4 = North. */
export const WINDS: readonly Wind[] = ['east', 'south', 'west', 'north'];

/** What each wind is called, in English and as it is written on its tile. */
export const WIND_LABELS: Record<Wind, { name: string; chinese: string }> = {
  east: { name: 'East', chinese: '東' },
  south: { name: 'South', chinese: '南' },
  west: { name: 'West', chinese: '西' },
  north: { name: 'North', chinese: '北' },
};

export type Suit = 'char' | 'circle' | 'bamboo' | 'honour';

type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
type HonourId = 'wind-east' | 'wind-south' | 'wind-west' | 'wind-north' | 'dragon-red' | 'dragon-green' | 'dragon-white';
export type TileId = `char-${Rank}` | `circle-${Rank}` | `bamboo-${Rank}` | HonourId;

export interface TileInfo {
  id: TileId;
  suit: Suit;
  /** 1–9 for suited tiles; 0 for winds and dragons */
  rank: number;
  /** What a player calls it, e.g. "3 Characters", "East wind" */
  name: string;
}

const RANKS: Rank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** What players call each suit; the bamboo suit adds an s when it is the whole suit rather than a tile */
export const SUIT_NAMES = { char: 'Characters', circle: 'Circles', bamboo: 'Bamboo' } as const;

/** The word with a capital first letter */
export const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const HONOURS: { id: HonourId; name: string }[] = [
  { id: 'wind-east', name: 'East wind' },
  { id: 'wind-south', name: 'South wind' },
  { id: 'wind-west', name: 'West wind' },
  { id: 'wind-north', name: 'North wind' },
  { id: 'dragon-red', name: 'Red dragon' },
  { id: 'dragon-green', name: 'Green dragon' },
  { id: 'dragon-white', name: 'White dragon' },
];

/** The 34 standard tiles in rack order: characters, circles, bamboos, then winds and dragons. */
export const STANDARD_TILES: readonly TileInfo[] = [
  ...(['char', 'circle', 'bamboo'] as const).flatMap((suit) =>
    RANKS.map((rank): TileInfo => ({
      id: `${suit}-${rank}`,
      suit,
      rank,
      name: rank === 1 && suit === 'bamboo' ? '1 Bamboo (bird)' : `${rank} ${SUIT_NAMES[suit]}`,
    })),
  ),
  ...HONOURS.map(({ id, name }) => ({ id, suit: 'honour' as const, rank: 0, name })),
];

export const TILE_ORDER = new Map(STANDARD_TILES.map((t, i) => [t.id, i]));

const TILE_IDS: ReadonlySet<string> = new Set(STANDARD_TILES.map((t) => t.id));

/** Whether a string is one of the 34 tiles */
export const isTileId = (id: string): id is TileId => TILE_IDS.has(id);

/**
 * The tile with this suit and rank. A rank worked out in code (the next one up, the end of a run) can be off the end of
 * the suit, and a string built from it is no tile: this says so, where a cast would pass it on.
 */
export function suitedTile(suit: Suit, rank: number): TileId {
  const id = `${suit}-${rank}`;
  if (!isTileId(id)) throw new Error(`No such tile: ${id}`);
  return id;
}

/** The tile for a wind */
export const windTile = (wind: Wind): TileId => `wind-${wind}`;
const INFO = new Map(STANDARD_TILES.map((t) => [t.id, t]));

export function tileInfo(id: TileId): TileInfo {
  const info = INFO.get(id);
  if (!info) throw new Error(`Unknown tile: ${id}`);
  return info;
}

const SUITS_BY_LETTER = { m: 'char', p: 'circle', s: 'bamboo' } as const;
const HONOURS_BY_LETTER: Record<string, TileId> = {
  E: 'wind-east',
  S: 'wind-south',
  W: 'wind-west',
  N: 'wind-north',
  C: 'dragon-red',
  F: 'dragon-green',
  P: 'dragon-white',
};

/**
 * Tiles from a short code, one group per word: "123m 456p 789s EEE CC" is 1-2-3 characters, 4-5-6 circles,
 * 7-8-9 bamboo, three East winds and two red dragons (m characters, p circles, s bamboo; E S W N winds;
 * C F P red, green and white dragons). The groups are how the tiles are shown as sets.
 */
export function tilesFromCode(code: string): TileId[][] {
  return code
    .trim()
    .split(/\s+/)
    .filter((group) => group !== '')
    .map((group) => {
      const letter = group.slice(-1);
      if (letter === 'm' || letter === 'p' || letter === 's')
        return [...group.slice(0, -1)].map((digit) => suitedTile(SUITS_BY_LETTER[letter], Number(digit)));
      return [...group].map((h) => {
        const id = HONOURS_BY_LETTER[h];
        if (!id) throw new Error(`Bad tile code ${group}`);
        return id;
      });
    });
}
