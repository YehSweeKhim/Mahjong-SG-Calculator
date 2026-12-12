// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { isTileId, suitedTile, tilesFromCode, windTile, type Wind } from '@/rules';

describe('tilesFromCode', () => {
  it('reads suits and honours, one group per word', () => {
    expect(tilesFromCode('123m 99p EEE CC')).toEqual([
      ['char-1', 'char-2', 'char-3'],
      ['circle-9', 'circle-9'],
      ['wind-east', 'wind-east', 'wind-east'],
      ['dragon-red', 'dragon-red'],
    ]);
  });

  it('reads bamboo, the other winds and the other dragons', () => {
    expect(tilesFromCode('5s SWN FP')).toEqual([['bamboo-5'], ['wind-south', 'wind-west', 'wind-north'], ['dragon-green', 'dragon-white']]);
  });

  it('is empty for no tiles, and refuses a tile it does not know', () => {
    expect(tilesFromCode('')).toEqual([]);
    expect(() => tilesFromCode('123x')).toThrow(/Bad tile code/);
  });
});

describe('Building a tile id from a suit and a rank', () => {
  it('makes the tile for a suit and a rank', () => {
    expect(suitedTile('char', 3)).toBe('char-3');
    expect(suitedTile('bamboo', 9)).toBe('bamboo-9');
  });

  it('refuses a rank off the end of the suit, or a suit with no ranks, rather than make an id that is no tile', () => {
    expect(() => suitedTile('circle', 10)).toThrow(/circle-10/);
    expect(() => suitedTile('circle', 0)).toThrow(/circle-0/);
    expect(() => suitedTile('honour', 1)).toThrow(/honour-1/);
  });

  it('says whether a string is one of the 34 tiles', () => {
    expect(isTileId('dragon-red')).toBe(true);
    expect(isTileId('char-9')).toBe(true);
    expect(isTileId('char-10')).toBe(false);
    expect(isTileId('flower-red-1')).toBe(false);
  });

  it('names the tile of each wind', () => {
    expect(['east', 'south', 'west', 'north'].map((wind) => windTile(wind as Wind))).toEqual([
      'wind-east',
      'wind-south',
      'wind-west',
      'wind-north',
    ]);
  });
});
