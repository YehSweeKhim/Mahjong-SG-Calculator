// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { angleFrom, nearestWind, turnTo } from './compassMath';

describe('angleFrom: where the pointer is around the dial, clockwise from the top', () => {
  it.each([
    ['straight up', 0, -50, 0],
    ['to the right', 50, 0, 90],
    ['straight down', 0, 50, 180],
    ['to the left', -50, 0, 270],
  ])('%s', (_, dx, dy, degrees) => {
    expect(angleFrom(dx, dy)).toBeCloseTo(degrees);
  });
});

describe('nearestWind: the seat the needle is pointing at (laid out as at the table: East bottom, South right, West top, North left)', () => {
  it.each([
    [0, 'west'],
    [44, 'west'],
    [46, 'south'],
    [90, 'south'],
    [180, 'east'],
    [270, 'north'],
    [316, 'west'],
    [360, 'west'],
    [-90, 'north'],
    [450, 'south'],
  ] as const)('%i degrees is %s', (degrees, wind) => {
    expect(nearestWind(degrees)).toBe(wind);
  });
});

describe('turnTo: the needle goes the shortest way round', () => {
  it('turns a quarter forward or back, never three quarters', () => {
    expect(turnTo(90, 'east')).toBe(180);
    expect(turnTo(90, 'west')).toBe(0);
    expect(turnTo(0, 'north')).toBe(-90);
    expect(turnTo(270, 'west')).toBe(360);
  });

  it('keeps counting round, so a second lap does not unwind', () => {
    expect(turnTo(360, 'south')).toBe(450);
    expect(turnTo(-90, 'east')).toBe(-180);
  });

  it('stays put when already there', () => {
    expect(turnTo(450, 'south')).toBe(450);
  });
});
