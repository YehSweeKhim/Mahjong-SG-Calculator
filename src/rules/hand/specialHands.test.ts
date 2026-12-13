// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TABLE_SETTINGS,
  evaluateHand,
  type BonusTileId,
  type DeclaredSet,
  type HouseRules,
  type MaxTai,
  type TableSettings,
  type TileId,
  type Wind,
  type WinMethod,
} from '@/rules';
import { tiles } from '@/test/hands';

interface Options {
  winMethod?: WinMethod;
  seatWind?: Wind;
  roundWind?: Wind;
  bonus?: BonusTileId[];
  declared?: DeclaredSet[];
  robbedGang?: boolean;
  maxTai?: MaxTai;
  houseRules?: Partial<HouseRules>;
}

/** Evaluate a hand written as a tile code; the last tile in the code won it. Seat West, round East. */
function evaluate(
  code: string,
  {
    winMethod = 'discard',
    seatWind = 'west',
    roundWind = 'east',
    bonus = [],
    declared = [],
    robbedGang = false,
    maxTai = 5,
    houseRules = {},
  }: Options = {},
) {
  const t = tiles(code);
  const settings: TableSettings = {
    ...DEFAULT_TABLE_SETTINGS,
    maxTai,
    // These tests are about hands, so the table plays Seven Pairs unless one says otherwise
    houseRules: { ...DEFAULT_TABLE_SETTINGS.houseRules, sevenPairs: true, ...houseRules },
  };
  return evaluateHand(
    { tiles: t, winningTile: t.at(-1) as TileId, winMethod, seatWind, roundWind, bonus: { tiles: bonus }, declared, robbedGang },
    settings,
  );
}

const lines = (result: ReturnType<typeof evaluate>) => (result.status === 'win' ? result.taiLines.map((l) => `${l.name} ${l.tai}`) : []);
const tai = (result: ReturnType<typeof evaluate>) => (result.status === 'win' ? [result.uncappedTai, result.tai] : []);

describe('Seven Pairs', () => {
  const SEVEN = '11m 33m 55p 77p 99s 22s EE';

  const SELF = { winMethod: 'selfDraw' } as const;

  it('scores 2 tai, fully concealed, with Zi Mo and Men Qing as every tile is drawn', () => {
    const result = evaluate(SEVEN, SELF);

    expect(lines(result)).toEqual(['Seven Pairs 2', 'Zi Mo (自摸) 1', 'Men Qing (门清) 1']);
    expect(result.status === 'win' && result.reading).toBeNull();
  });

  // The TheSmartLocal chart: "you MUST draw every tile yourself", so not even the winning tile can be a discard
  it('is not a win on a discard, and says every tile must be drawn', () => {
    const result = evaluate(SEVEN);

    expect(result).toMatchObject({
      status: 'notAWin',
      message: 'You have seven pairs, but Seven Pairs needs every tile drawn yourself, so you can’t win this hand on a discard.',
      notes: [{ ruleId: 'seven-pairs' }],
    });
  });

  it('adds a one-suit colour on top', () => {
    // pairs that can't also be read as runs, or the four-chi reading would score higher
    expect(lines(evaluate('11m 44m 77m 22m 55m 88m 99m', SELF))).toEqual([
      'Seven Pairs 2',
      'Full Colour 4',
      'Zi Mo (自摸) 1',
      'Men Qing (门清) 1',
    ]);
    expect(lines(evaluate('11m 33m 55m 77m 99m EE SS', SELF))).toEqual([
      'Seven Pairs 2',
      'Half Colour 2',
      'Zi Mo (自摸) 1',
      'Men Qing (门清) 1',
    ]);
  });

  it('needs seven different pairs: four of a tile is not two pairs', () => {
    expect(evaluate('1111m 33m 55p 77p 99s 22s').status).toBe('notAWin');
  });

  it('is a house rule: when it is off the hand is not a win, and a note points to Table settings', () => {
    const result = evaluate(SEVEN, { ...SELF, houseRules: { sevenPairs: false } });

    expect(result).toMatchObject({
      status: 'notAWin',
      notes: [{ text: 'Seven Pairs is switched off at this table. Turn it on in Table settings to score it.', ruleId: 'seven-pairs' }],
    });
  });

  it('is not available with declared sets', () => {
    expect(evaluate('11m 33m 55p 77p 99s 2s', { declared: [{ kind: 'pong', tile: 'char-5' }] }).status).toBe('notAWin');
  });
});

describe('Thirteen Wonders', () => {
  // 1 and 9 of each suit, the four winds and three dragons, with one of them doubled (the 1 of characters)
  const WONDERS = '119m 19p 19s ESWNCFP';

  it('scores 13 tai', () => {
    const result = evaluate(WONDERS, { maxTai: 13 });

    expect(lines(result)).toEqual(['Thirteen Wonders 13']);
    expect(tai(result)).toEqual([13, 13]);
  });

  it.each([
    [5, 5],
    [6, 6],
    [8, 8],
    [10, 10],
    [13, 13],
  ] as [MaxTai, number][])('is capped at a %i-tai table: pays %i, capped from 13 where it has to be', (maxTai, paid) => {
    expect(tai(evaluate(WONDERS, { maxTai }))).toEqual([13, paid]);
  });

  it('needs all 13 different tiles', () => {
    expect(evaluate('119m 19p 19s ESWNCFF').status).toBe('notAWin');
  });
});

describe('Four Great Blessings and Four Lesser Blessings', () => {
  it('Four Great Blessings: all four wind Pongs is 5 tai, in place of the wind Pongs and Pongpong Hu', () => {
    // won on the last North, which completes a pong, so it is not also Hidden Treasure
    const result = evaluate('EEE SSS WWW 55m NNN');

    expect(lines(result)).toEqual(['Four Great Blessings 5', 'Half Colour 2']);
    expect(tai(result)).toEqual([7, 5]);
  });

  it('is a win as soon as the fourth wind is declared, with no other tiles needed', () => {
    const declared: DeclaredSet[] = [
      { kind: 'pong', tile: 'wind-east' },
      { kind: 'pong', tile: 'wind-south' },
      { kind: 'gang', tile: 'wind-west' },
      { kind: 'concealedGang', tile: 'wind-north' },
    ];
    const result = evaluate('', { declared });

    expect(lines(result)).toEqual(['Four Great Blessings 5']);
    expect(result.status === 'win' && result.reading).toBeNull();
  });

  it('three wind declared is not yet a win', () => {
    expect(
      evaluate('', {
        declared: [
          { kind: 'pong', tile: 'wind-east' },
          { kind: 'pong', tile: 'wind-south' },
          { kind: 'pong', tile: 'wind-west' },
        ],
      }).status,
    ).toBe('incomplete');
  });

  it('Four Lesser Blessings: three wind Pongs and a pair of the fourth is 2 tai net, not the seat and round wind Pongs on top', () => {
    // seat West, round East: the East and West pongs would score 1 each, and the net is 2 together
    expect(lines(evaluate('EEE SSS WWW 123m NN'))).toEqual(['Four Lesser Blessings 2', 'Half Colour 2']);
  });

  it('Four Lesser Blessings stacks with the rest of the hand', () => {
    expect(lines(evaluate('NN EEE SSS WWW 222m'))).toEqual(['Four Lesser Blessings 2', 'Pongpong Hu (对对胡) 2', 'Half Colour 2']);
  });
});

describe('Paid as a self-draw, whichever way it was won', () => {
  const FLOWERS = [
    'flower-red-1',
    'flower-red-2',
    'flower-red-3',
    'flower-red-4',
    'flower-blue-1',
    'flower-blue-2',
    'flower-blue-3',
    'flower-blue-4',
  ] as const;
  const payers = (result: ReturnType<typeof evaluate>) =>
    result.status === 'win' ? [result.payout.settlement, result.payout.payers.map((p) => [p.role, p.players])] : [];

  // singaporemahjong.com and singaporemahjongrules.com: Thirteen Wonders is scored as if the player drew the winning tile
  it('Thirteen Wonders won on a discard: all three pay, as on a self-draw, and a note says so', () => {
    const result = evaluate('119m 19p 19s ESWNCFP');

    expect(payers(result)).toEqual(['selfDraw', [['eachOpponent', 3]]]);
    expect(result.status === 'win' && result.notes).toEqual([
      { text: 'Thirteen Wonders is paid as if you drew the winning tile yourself, even on a discard.', ruleId: 'thirteen-wonders' },
    ]);
  });

  it('Thirteen Wonders won by self-draw says nothing more, and pays the same', () => {
    const result = evaluate('119m 19p 19s ESWNCFP', { winMethod: 'selfDraw' });

    expect(payers(result)).toEqual(['selfDraw', [['eachOpponent', 3]]]);
    expect(result.status === 'win' && result.notes).toBeUndefined();
  });

  // the singaporemahjong rules doc: all eight flowers "ends as a zi-mo win"
  it.each(['discard', 'selfDraw'] as const)('Eight Flowers pays as a self-draw, with the win method set to %s', (winMethod) => {
    const result = evaluateHand(
      { tiles: [], winMethod, seatWind: 'west', roundWind: 'east', bonus: { tiles: [...FLOWERS] } },
      { ...DEFAULT_TABLE_SETTINGS },
    );

    expect(payers(result)).toEqual(['selfDraw', [['eachOpponent', 3]]]);
  });

  it('an ordinary hand still pays by how it was won', () => {
    expect(payers(evaluate('123m 456p 789s EE CCC'))[0]).toBe('everyonePays');
  });
});

describe('the Max tai hands', () => {
  it('Hidden Treasure: four concealed Pongs, self-drawn, scores the Max tai', () => {
    const result = evaluate('111m 222p 333s 444m 55p', { winMethod: 'selfDraw', maxTai: 8 });

    expect(lines(result)).toEqual(['Hidden Treasure 8']);
    expect(tai(result)).toEqual([8, 8]);
  });

  // singaporemahjongclub.com: "four concealed pongs completed by self-draw"; Seedly: "Four Concealed Pongs (self-drawn)"
  it('Hidden Treasure must be self-drawn: on a discard it is an ordinary hand, even when the tile makes the pair', () => {
    expect(lines(evaluate('111m 222p 333s 444m 55p'))).toEqual(['Pongpong Hu (对对胡) 2']);
    expect(lines(evaluate('111m 222p 333s 55p 444m'))).not.toContain('Hidden Treasure 5');
  });

  it('Hidden Treasure counts a concealed Gang as a concealed Pong, and an exposed Pong or Gang does not', () => {
    const concealed: DeclaredSet[] = [{ kind: 'concealedGang', tile: 'char-1' }];
    expect(lines(evaluate('222p 333s 444m 55p', { winMethod: 'selfDraw', declared: concealed }))).toEqual(['Hidden Treasure 5']);

    const exposed: DeclaredSet[] = [{ kind: 'pong', tile: 'char-1' }];
    expect(lines(evaluate('222p 333s 444m 55p', { winMethod: 'selfDraw', declared: exposed }))).not.toContain('Hidden Treasure 5');
  });

  it('All Honours: only winds and dragons, scores the Max tai', () => {
    expect(lines(evaluate('EEE SSS CCC FFF NN', { maxTai: 10 }))).toEqual(['All Honours 10']);
  });

  it('Eighteen Arhats: four Gangs, scores the Max tai', () => {
    const declared: DeclaredSet[] = [
      { kind: 'gang', tile: 'char-1' },
      { kind: 'gang', tile: 'char-5' },
      { kind: 'concealedGang', tile: 'circle-3' },
      { kind: 'concealedGang', tile: 'bamboo-7' },
    ];
    const result = evaluate('99s', { declared, maxTai: 6 });

    expect(lines(result)).toEqual(['Eighteen Arhats 6']);
    expect(tai(result)).toEqual([6, 6]);
  });

  it('three Gangs is not Eighteen Arhats', () => {
    const declared: DeclaredSet[] = [
      { kind: 'gang', tile: 'char-1' },
      { kind: 'gang', tile: 'char-5' },
      { kind: 'gang', tile: 'circle-3' },
    ];
    expect(lines(evaluate('456s 99s', { declared }))).not.toContain('Eighteen Arhats 5');
  });
});

describe('Men Qing', () => {
  const HAND = '123m 456p 789s EE CCC';

  it('adds +1 tai to a self-drawn win with no discard taken, on top of Zi Mo', () => {
    expect(lines(evaluate(HAND, { winMethod: 'selfDraw' }))).toEqual(['Dragon Pong (中) 1', 'Zi Mo (自摸) 1', 'Men Qing (门清) 1']);
  });

  it('needs a self-draw: a discard win has none', () => {
    expect(lines(evaluate(HAND))).toEqual(['Dragon Pong (中) 1']);
  });

  it('is lost by declaring a Chi, a Pong or an exposed Gang, which take a discard', () => {
    for (const kind of ['chi', 'pong', 'gang'] as const) {
      const declared: DeclaredSet[] = [{ kind, tile: 'char-1' }];
      expect(lines(evaluate('456p 789s EE CCC', { winMethod: 'selfDraw', declared }))).not.toContain('Men Qing (门清) 1');
    }
  });

  it('is kept by a concealed Gang, which is all drawn yourself', () => {
    const declared: DeclaredSet[] = [{ kind: 'concealedGang', tile: 'char-1' }];
    expect(lines(evaluate('456p 789s EE CCC', { winMethod: 'selfDraw', declared }))).toContain('Men Qing (门清) 1');
  });

  it('is a house rule: with it off there is no extra tai', () => {
    expect(lines(evaluate(HAND, { winMethod: 'selfDraw', houseRules: { menQing: false } }))).toEqual([
      'Dragon Pong (中) 1',
      'Zi Mo (自摸) 1',
    ]);
  });
});

describe('Robbing the Gang', () => {
  it('adds +1 tai to a discard win', () => {
    expect(lines(evaluate('123m 456p 789s EE CCC', { robbedGang: true }))).toEqual(['Dragon Pong (中) 1', 'Robbing the Gang (抢杠) 1']);
  });

  it('does nothing on a self-draw, which robs nobody', () => {
    expect(lines(evaluate('123m 456p 789s EE CCC', { winMethod: 'selfDraw', robbedGang: true }))).not.toContain(
      'Robbing the Gang (抢杠) 1',
    );
  });
});
