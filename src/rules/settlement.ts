// Settlement: who pays what for a hand, and the Instant Payouts (bites) settled beside it.
// Pure, side-effect free. All money is in integer cents.

import type { Wind } from './tiles';
import {
  clampToMaxTai,
  DEFAULT_TABLE_SETTINGS,
  MIN_TAI,
  stakesAt,
  type HouseRules,
  type StakesStep,
  type TableSettings,
} from './tableSettings';

export type WinMethod = 'discard' | 'selfDraw';

export type PayerRole = 'shooter' | 'otherPlayers' | 'eachOpponent';

export interface Payer {
  role: PayerRole;
  /** How many players share this row */
  players: number;
  /** What each of those players pays, in cents */
  centsEach: number;
}

/** Which settlement rule decided who pays */
export type Settlement = 'shooterPay' | 'everyonePays' | 'selfDraw';

export interface HandPayout {
  tai: number;
  winMethod: WinMethod;
  settlement: Settlement;
  winnerCollectsCents: number;
  payers: Payer[];
  /** Bites settled separately from the hand, one item per kind with a count above 0; never capped by the Max tai */
  instantPayouts: InstantPayout[];
  instantTotalCents: number;
}

/** What the winner collects in all: the hand, plus the instant payouts if they are being added to it */
export function totalCollected(payout: Pick<HandPayout, 'winnerCollectsCents' | 'instantTotalCents'>, addInstant: boolean): number {
  return payout.winnerCollectsCents + (addInstant ? payout.instantTotalCents : 0);
}

/**
 * The Instant Payouts Quick tai can count: exposed gang, concealed gang, an animal or flower pair paid by everyone,
 * one already held in the starting tiles (before replacing flowers), which An Yao 2× doubles, a full set of four
 * flowers of one colour, and both flowers of another seat's number, paid by that seat's player alone.
 */
export type InstantKind = 'exposedGang' | 'concealedGang' | 'bonusPayout' | 'bonusPayoutAtStart' | 'bonusSet' | 'otherFlowerPair';

/**
 * Instant Payout kinds in the order they are itemised and offered, the most often met first, as the Guide ranks them: a
 * Gang and an animal or flower pair turn up in many hands, another seat's flower pair now and then; a concealed Gang and a set of
 * four flowers are rare, and An Yao (held in the first tiles) is only a house rule. This is a judgement of how
 * often they come up, not something the rule sources rank.
 */
export const INSTANT_KINDS: readonly InstantKind[] = [
  'exposedGang',
  'bonusPayout',
  'otherFlowerPair',
  'concealedGang',
  'bonusSet',
  'bonusPayoutAtStart',
];

/** The Instant Payouts a built hand's Bonus Tiles earn: Cat + Rat, Rooster + Centipede, two flowers of one number, a one-colour set of four flowers. */
export type BonusInstantKind = 'catRat' | 'roosterCentipede' | 'flowerPair' | 'flowerSet';

export type InstantCounts = Record<InstantKind, number>;

/**
 * How many of each group one hand can really have. Gangs: 4, as a hand is four sets. Pairs paid by everyone: 3
 * (cat with rat, rooster with centipede, and your own flower pair), however many were held from the start. Full
 * sets of flowers: 2, one for each colour. Other seats' flower pairs: 3, one for each other seat.
 */
const INSTANT_LIMITS: { kinds: readonly InstantKind[]; most: number }[] = [
  { kinds: ['exposedGang', 'concealedGang'], most: 4 },
  { kinds: ['bonusPayout', 'bonusPayoutAtStart'], most: 3 },
  { kinds: ['bonusSet'], most: 2 },
  { kinds: ['otherFlowerPair'], most: 3 },
];

/** The highest this kind's count can go, given what is already counted in its group. */
export function maxInstantCount(kind: InstantKind, counts: InstantCounts): number {
  const group = INSTANT_LIMITS.find((g) => g.kinds.includes(kind));
  if (!group) return Infinity;
  return group.most - group.kinds.reduce((sum, k) => sum + (k === kind ? 0 : counts[k]), 0);
}

export const NO_INSTANT_PAYOUTS: InstantCounts = {
  exposedGang: 0,
  concealedGang: 0,
  bonusPayout: 0,
  bonusPayoutAtStart: 0,
  bonusSet: 0,
  otherFlowerPair: 0,
};

export interface InstantPayer {
  /** Every opponent; (Exposed gang: discarder pays) whoever threw the gang tile; or the one player whose seat a flower pair belongs to */
  role: 'eachOpponent' | 'gangDiscarder' | 'seatPlayer';
  players: number;
  centsEach: number;
  /** For `seatPlayer`: the seat of the player who pays */
  wind?: Wind;
}

export interface InstantPayout {
  kind: InstantKind | BonusInstantKind;
  count: number;
  totalCents: number;
  payers: InstantPayer[];
  /** A flower pair's printed number (1 to 4) */
  numeral?: 1 | 2 | 3 | 4;
  /** A flower set's colour */
  colour?: 'red' | 'blue';
  /** An Yao 2× was applied: the bonus tiles were held in the starting tiles */
  doubled?: boolean;
}

export interface QuickPayoutInput {
  tai: number;
  winMethod: WinMethod;
  /** How many of each Instant Payout the winner is owed; missing kinds count as 0 */
  instant?: Partial<InstantCounts>;
}

export function calculateQuickPayout(
  { tai, winMethod, instant = {} }: QuickPayoutInput,
  settings: TableSettings = DEFAULT_TABLE_SETTINGS,
): HandPayout {
  const capped = clampToMaxTai(tai, settings);
  const { u, s } = stakesAt(capped, settings);
  const { settlement, payers } = whoPays(winMethod, settings.houseRules, { u, s });
  const winnerCollectsCents = payers.reduce((sum, p) => sum + p.players * p.centsEach, 0);
  const instantPayouts = quickInstantPayouts(instant, settings);
  const instantTotalCents = instantPayouts.reduce((sum, i) => sum + i.totalCents, 0);
  return { tai: capped, winMethod, settlement, winnerCollectsCents, payers, instantPayouts, instantTotalCents };
}

/**
 * Quick tai's bites, priced from the 1-tai amounts (x = small, 2x = large) and never capped: an exposed Gang or an
 * animal or flower payout is 2x from each opponent, and a concealed Gang 4x. Singapore sources agree on this ratio
 * (singaporemahjong.com, singaporemahjongclub.com/scoring-guide, singaporemahjongrules.com): on a 1/2 table a Gang
 * pays 2 and a concealed Gang 4. An Yao 2× doubles only the payouts the player says were held in the starting tiles.
 */
function quickInstantPayouts(instant: Partial<InstantCounts>, settings: TableSettings): InstantPayout[] {
  const { s: twoX } = stakesAt(MIN_TAI, settings);
  const discarderPays = settings.houseRules.gangDiscarderPays;
  const anYao = settings.houseRules.anYaoDouble ? 2 : 1;
  return INSTANT_KINDS.flatMap((kind) => {
    const raw = instant[kind] ?? 0;
    const count = Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 0;
    if (count === 0) return [];
    // Each opponent's share: 2x for an exposed Gang or a pair, 4x for a concealed Gang or a full set
    const each = (kind === 'concealedGang' || kind === 'bonusSet' ? 2 : 1) * twoX * count;
    const payers: InstantPayer[] =
      kind === 'exposedGang' && discarderPays
        ? [{ role: 'gangDiscarder', players: 1, centsEach: 3 * each }]
        : kind === 'otherFlowerPair'
          ? [{ role: 'seatPlayer', players: 1, centsEach: each }]
          : kind === 'bonusPayoutAtStart'
            ? [{ role: 'eachOpponent', players: 3, centsEach: anYao * each }]
            : [{ role: 'eachOpponent', players: 3, centsEach: each }];
    const totalCents = payers.reduce((sum, p) => sum + p.players * p.centsEach, 0);
    return [{ kind, count, totalCents, payers }];
  });
}

/**
 * What each player pays on a discard win at one tai step (u = small, s = large), under the table's House Rules.
 * Shooter pay: the shooter pays for the whole table (two small shares and the large one) and the others nothing.
 * Everyone pays: the shooter pays the large amount and each of the other two the small amount.
 * The payout and the payout table both read it, so they can't disagree.
 */
export function discardShares({ u, s }: StakesStep, rules: HouseRules): { shooter: number; otherPlayers: number } {
  return rules.shooterPay ? { shooter: 2 * u + s, otherPlayers: 0 } : { shooter: s, otherPlayers: u };
}

/** Split the Hand Payout between the opponents under the table's House Rules (the spec's (u, s) model). */
function whoPays(winMethod: WinMethod, rules: HouseRules, step: StakesStep): { settlement: Settlement; payers: Payer[] } {
  if (winMethod === 'selfDraw') {
    return { settlement: 'selfDraw', payers: [{ role: 'eachOpponent', players: 3, centsEach: step.s }] };
  }
  const { shooter, otherPlayers } = discardShares(step, rules);
  return {
    settlement: rules.shooterPay ? 'shooterPay' : 'everyonePays',
    payers: [
      { role: 'shooter', players: 1, centsEach: shooter },
      { role: 'otherPlayers', players: 2, centsEach: otherPlayers },
    ],
  };
}
