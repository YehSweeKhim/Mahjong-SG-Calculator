// The Guide's catalog: every hand and rule the calculator scores, in the words players use, keyed by the
// rule id on the tai lines. Pure data. A test scores every example, so a value here can't drift from the code.
import type { BonusTileId } from './bonus';
import type { DeclaredSet } from './hand/declaredSets';
import type { WinMethod } from './settlement';
import type { TileId, Wind } from './tiles';

/** `winning` and `bonus` are the ways to earn tai, `instant` what pays you at once; `howToPlay` is read before playing */
export type GuideCategory = 'winning' | 'bonus' | 'instant' | 'howToPlay';

/** A hand that shows the rule, laid out so the calculator can load it as it is. */
export interface GuideExample {
  /** The concealed tiles as a tile code ("123m 99p EEE"); each group is shown as a set */
  tiles?: string;
  declared?: DeclaredSet[];
  bonus?: BonusTileId[];
  /** The tile that won the hand: the last in `tiles` unless said */
  winningTile?: TileId;
  winMethod?: WinMethod;
  /** West unless said, which no example pongs, so winds only score where an example says so */
  seatWind?: Wind;
  /** East unless said */
  roundWind?: Wind;
  robbedFlower?: boolean;
  robbedGang?: boolean;
}

/** A card to point to, with why a reader would want it: the card it is part of, or a step up or down from */
export interface GuideLink {
  id: string;
  why: string;
}

export interface GuideEntry {
  /** The rule id on the tai line this explains */
  ruleId: string;
  category: GuideCategory;
  /** The hand's name in Title Case */
  name: string;
  /** What players call it, in Chinese */
  localTerm?: string;
  /** What it is worth, as shown: "4 tai", "+1 tai", "table limit" */
  badge: string;
  /** The tai it adds, where that is a fixed number; tests hold it to what the scoring pays */
  tai?: number;
  /**
   * Optional: published rules say tables choose whether to play it, and Table settings has its switch. Only Seven
   * Pairs and Men Qing, checked against singaporemahjongclub.com/scoring-guide and singaporemahjong.com/rules
   */
  houseRule?: boolean;
  /** Other names the card goes by, so a search for any of them finds it: what was folded into it */
  alsoCalled?: string[];
  /** Other rule ids this card answers for, as the tai lines carry them: what was folded into it */
  alsoIds?: string[];
  /** Cards to point to, shown as See also, each with the reason to look */
  related?: GuideLink[];
  /** One short line shown under a How to play card: only what the card, its buttons and its See also don't already say */
  note?: string;
  /** Advice that goes with this rule, set apart from the rule itself */
  tips?: string[];
  /** Things done in order, shown numbered */
  steps?: { title: string; text: string }[];
  /** The different cases of what the rule describes, some with a picture */
  ways?: { title: string; text: string; picture?: string }[];
  /** The whole entry is advice, shown as a tip at the top of How to play */
  callout?: true;
  /** A condition that can stop you getting the hand: shown on the card without opening it */
  mustKnow?: string;
  /** What you need: read on the closed card */
  summary: string;
  /** How to go about it, in the opened card. Left out where it is down to what you draw */
  howToGet?: string;
  /** What else to know once you have it, such as what adds on top: never a repeat of the summary */
  watchOut: string;
  example?: GuideExample;
  /**
   * The example again with one thing changed, to show what that does: the same Ping Hu hand with a flower, which is
   * Smelly Ping Hu. Each says what it is worth, and the tests hold it to what the scoring pays.
   */
  contrasts?: { label: string; tai: number; example: GuideExample }[];
}

const WEST_FLOWER: BonusTileId = 'flower-red-3';
const ALL_FLOWERS: BonusTileId[] = [
  'flower-red-1',
  'flower-red-2',
  'flower-red-3',
  'flower-red-4',
  'flower-blue-1',
  'flower-blue-2',
  'flower-blue-3',
  'flower-blue-4',
];
const ANIMALS: BonusTileId[] = ['animal-cat', 'animal-rat', 'animal-rooster', 'animal-centipede'];
// A hand that scores nothing by itself, to show a rule that adds to a hand: one dragon pong
const DRAGON_PONG_HAND = '123m 456p 789s EE CCC';
// Worth nothing by itself (the pong of 2s stops it being Ping Hu), so a bonus added to it is all that scores
const PLAIN_HAND = '123m 456p 789s 222s 55p';

/** The Guide, in reading order: the hands that win, then how tai are counted, then tips. */
export const GUIDE_ENTRIES: readonly GuideEntry[] = [
  // ---- Winning hands
  {
    ruleId: 'ping-hu',
    category: 'winning',
    name: 'Ping Hu',
    localTerm: '平胡',
    badge: '4 tai',
    tai: 4,
    mustKnow:
      'If you win on another player’s discard, you must be waiting on two sides: either of two tiles would finish your hand. For example, holding 4-5, you can win on a 3 or a 6. If you draw the winning tile yourself, this wait rule doesn’t apply.',
    summary:
      'Make four Chis 吃 (runs of three in a row in one suit, like 3-4-5) and a pair, with no flowers or animals face up in front of you. Even one flower or animal makes it Smelly Ping Hu 臭平胡, worth only 1 tai.',
    tips: [
      'Count the flowers and animals already face up on the table. If only a few have appeared, you could still draw one yourself and drop from 4 tai to 1, so aiming for Pongs 碰 or a one-suit hand is safer.',
    ],
    howToGet:
      'Keep tiles that are next to each other in number, like 4-5, so you can make runs. Throw away winds and dragons early, because they can’t be part of a run.',
    alsoCalled: ['Smelly Ping Hu', '臭平胡'],
    alsoIds: ['smelly-ping-hu'],
    related: [
      { id: 'seat-flower', why: 'Any flower you hold turns this hand into Smelly Ping Hu 臭平胡 (1 tai).' },
      { id: 'full-colour', why: 'All Chis in one suit makes 8 tai with this hand.' },
    ],
    watchOut:
      'The pair can’t be a dragon, your seat’s wind or the round’s wind. Some tables allow the round’s wind as the pair, and you can turn that on in Table settings.\nSmelly Ping Hu 臭平胡 is 1 tai, and each animal and each flower with your seat’s number adds 1 tai more. So a Smelly Ping Hu 臭平胡 hand is often worth more than 1 tai.',
    example: { tiles: '234m 456p 678s 345s 55p', winningTile: 'char-4' },
    contrasts: [
      {
        label: 'The same hand with a flower is Smelly Ping Hu 臭平胡: 1 tai.',
        tai: 1,
        example: { tiles: '234m 456p 678s 345s 55p', winningTile: 'char-4', bonus: ['flower-red-1'] },
      },
    ],
  },
  {
    ruleId: 'pongpong-hu',
    category: 'winning',
    name: 'Pongpong Hu',
    localTerm: '对对胡',
    badge: '2 tai',
    tai: 2,
    summary: 'Make four Pongs 碰 (or Gangs 杠) and a pair, with no Chis 吃 at all.',
    howToGet:
      'Go for this hand when you already have two or three pairs. Each pair needs just one more tile to become a Pong 碰, and you can take that tile from any player’s discard.',
    related: [
      { id: 'hidden-treasure', why: 'Drawing every tile of all four Pongs 碰 yourself pays the tai limit.' },
      { id: 'half-colour', why: 'With Pongpong Hu 对对胡, 4 tai in total.' },
      { id: 'full-colour', why: 'With Pongpong Hu 对对胡, 6 tai in total.' },
    ],
    watchOut:
      'Pongpong Hu 对对胡 plus Half Colour is 4 tai in total, and plus Full Colour 6 tai in total.\nIf you draw the winning tile yourself, and you also drew every tile of all four Pongs 碰 yourself, the hand is Hidden Treasure instead, which pays your tai limit.',
    example: { tiles: '111m 555p 999s NNN SS', winningTile: 'wind-north' },
  },
  {
    ruleId: 'half-colour',
    category: 'winning',
    name: 'Half Colour',
    localTerm: '混一色',
    badge: '2 tai',
    tai: 2,
    summary: 'All your tiles are from one suit (Characters, Circles or Bamboos), mixed with at least one wind or dragon.',
    howToGet: 'Go for this hand when most of your tiles are in one suit. Throw away the other two suits, but keep winds and dragons.',
    related: [
      { id: 'full-colour', why: 'The same idea with no winds or dragons: 4 tai.' },
      { id: 'pongpong-hu', why: 'If all your sets are Pongs 碰, add 2 tai (Pongpong Hu 对对胡).' },
      { id: 'dragon-pong', why: 'A dragon Pong 碰 adds 1 tai on top.' },
    ],
    watchOut:
      'A Pong 碰 of a dragon, of your seat’s wind or of the round’s wind adds 1 tai.\nIf all your sets are Pongs 碰, you also get 2 tai for Pongpong Hu 对对胡.',
    example: { tiles: '123m 456m 789m NNN SS' },
    contrasts: [
      {
        label: 'With all Pongs 碰, Pongpong Hu 对对胡 adds on top: 4 tai in total.',
        tai: 4,
        example: { tiles: '111m 555m 999m NNN SS' },
      },
    ],
  },
  {
    ruleId: 'full-colour',
    category: 'winning',
    name: 'Full Colour',
    localTerm: '清一色',
    badge: '4 tai',
    tai: 4,
    summary: 'All 14 tiles are from one suit (Characters, Circles or Bamboos), with no winds or dragons.',
    howToGet:
      'Go for this hand when 8 or more of your tiles are in one suit. Other players may notice that you keep every tile of that suit, and stop throwing tiles of it.',
    related: [
      { id: 'half-colour', why: 'The same idea with winds or dragons allowed: 2 tai.' },
      { id: 'ping-hu', why: 'All Chis 吃 and no flowers or animals also make Ping Hu 平胡.' },
      { id: 'pongpong-hu', why: 'All Pongs 碰 also make Pongpong Hu 对对胡.' },
    ],
    watchOut:
      'All Chis 吃 and no flowers or animals: it is also Ping Hu 平胡, so 4 + 4 = 8 tai in total. The two-sided wait rule of Ping Hu 平胡 still applies.\nAll Chis 吃 but you hold a flower or animal: it is Smelly Ping Hu 臭平胡 instead, so 4 + 1 = 5 tai, plus any tai the flower or animal gives.\nAll Pongs 碰: it is also Pongpong Hu 对对胡, so 4 + 2 = 6 tai in total.\nThe total can never be more than your tai limit.',
    example: { tiles: '123m 456m 789m 234m 55m' },
    contrasts: [
      {
        label: 'With all Pongs 碰, Pongpong Hu 对对胡 adds on top: 6 tai in total.',
        tai: 6,
        example: { tiles: '111m 222m 555m 888m 99m' },
      },
    ],
  },
  {
    ruleId: 'half-terminals',
    category: 'winning',
    name: "Half 1's & 9's",
    localTerm: '混幺九',
    badge: '2 tai',
    tai: 2,
    summary: 'Use only 1s, 9s, winds and dragons, with at least one wind or dragon: no tiles from 2 to 8.',
    howToGet: 'Go for this hand when your starting tiles include many 1s, 9s, winds and dragons. Throw away your 2s to 8s.',
    related: [
      { id: 'terminals', why: 'The same idea with no winds or dragons: 4 tai.' },
      { id: 'half-colour', why: 'Another hand made of one suit plus winds or dragons.' },
    ],
    watchOut:
      'It’s 2 tai in total. These hands can only be Pongs 碰 (a Chi 吃 needs a 2 to 8), but Pongpong Hu 对对胡 doesn’t add on top.\nPongs 碰 of dragons, of your seat’s wind or of the round’s wind still add their own tai.',
    example: { tiles: '111m 999p NNN SSS WW', winningTile: 'wind-south' },
  },
  {
    ruleId: 'terminals',
    category: 'winning',
    name: "1's & 9's",
    localTerm: '清幺九',
    badge: '4 tai',
    tai: 4,
    summary: 'Use only 1s and 9s: no tiles from 2 to 8, and no winds or dragons.',
    howToGet: 'This hand is very rare. Only go for it if you already have several pairs of 1s and 9s.',
    related: [
      { id: 'half-terminals', why: 'The same idea with winds and dragons allowed: 2 tai.' },
      { id: 'pongpong-hu', why: 'Every set here is a Pong 碰, but Pongpong Hu 对对胡 doesn’t add on top.' },
    ],
    watchOut: 'It’s 4 tai in total. These hands can only be Pongs 碰 (a Chi 吃 needs a 2 to 8), but Pongpong Hu 对对胡 doesn’t add on top.',
    example: { tiles: '111m 999m 111p 999s 11s', winningTile: 'bamboo-9' },
  },
  {
    ruleId: 'dragon-pong',
    category: 'winning',
    name: 'Dragon Pong',
    localTerm: '箭刻',
    badge: '1 tai',
    tai: 1,
    summary: 'Collect three of the same dragon: red 中, green 發 or white 白.',
    howToGet: 'Keep a pair of any dragon. When anyone throws the third matching dragon, take it to make a Pong 碰.',
    related: [
      { id: 'three-lesser-scholars', why: 'Two dragon Pongs 碰 and a pair of the third dragon: 2 tai.' },
      { id: 'three-great-scholars', why: 'A Pong 碰 of all three dragons: 5 tai.' },
    ],
    watchOut:
      'This is an easy way to reach the 1 tai a hand needs to win.\nTwo dragon Pongs 碰 and a pair of the third dragon make Three Lesser Scholars.',
    example: { tiles: DRAGON_PONG_HAND, winningTile: 'dragon-red' },
  },
  {
    ruleId: 'three-lesser-scholars',
    category: 'winning',
    name: 'Three Lesser Scholars',
    localTerm: '小三元',
    badge: '2 tai',
    tai: 2,
    summary: 'Make Pongs 碰 of two dragons, and use the third dragon as your pair.',
    howToGet:
      'Collect pairs of dragons. When someone throws a dragon you hold a pair of, take it to make a Pong 碰. Do this for two dragons, and keep a pair of the third dragon as your pair.',
    related: [
      { id: 'dragon-pong', why: 'What one dragon Pong 碰 is worth.' },
      { id: 'three-great-scholars', why: 'The bigger hand, when the third dragon is a Pong 碰 too.' },
    ],
    watchOut: 'It’s 2 tai in total: the two dragon Pongs 碰 don’t add 1 tai each on top.',
    example: { tiles: '123m 456p CCC FFF PP', winningTile: 'dragon-green' },
  },
  {
    ruleId: 'three-great-scholars',
    category: 'winning',
    name: 'Three Great Scholars',
    localTerm: '大三元',
    badge: '5 tai',
    tai: 5,
    summary: 'Make a Pong 碰 of each of the three dragons: red 中, green 發 and white 白.',
    howToGet: 'After you lay two dragon Pongs 碰 face up, others will stop throwing the third dragon, so you may need to draw it yourself.',
    related: [
      { id: 'dragon-pong', why: 'What one dragon Pong 碰 is worth.' },
      { id: 'three-lesser-scholars', why: 'The smaller hand, when the third dragon is only a pair.' },
    ],
    watchOut:
      'You win as soon as you have all three Pongs 碰, even if the rest of your hand isn’t finished.\nIt’s 5 tai for all three together, not 1 tai each. If the rest of your hand is complete, other hands such as Pongpong Hu 对对胡 add on top.',
    example: { tiles: '123m CCC FFF PPP 55p', winningTile: 'dragon-white' },
  },
  {
    ruleId: 'seat-wind',
    category: 'winning',
    name: 'Wind Pongs',
    localTerm: '门风 圈风',
    badge: '1 tai',
    tai: 1,
    summary: 'Make a Pong 碰 of your seat’s wind (East 東, South 南, West 西 or North 北), or of the round’s wind. Each one is 1 tai.',
    howToGet:
      'Keep a pair of a wind that scores for you (your seat’s wind or the round’s wind). When anyone throws the third matching wind, take it to make a Pong 碰.',
    alsoCalled: ['Seat Wind', 'Round Wind'],
    alsoIds: ['round-wind'],
    related: [
      { id: 'four-lesser-blessings', why: 'Pongs 碰 of three winds and a pair of the fourth: 2 tai.' },
      { id: 'four-great-blessings', why: 'Pongs 碰 of all four winds: 5 tai.' },
      { id: 'dragon-pong', why: 'Another Pong 碰 worth 1 tai, made with dragons.' },
    ],
    watchOut:
      'The round’s wind starts as East, and a Pong 碰 of it scores for every player, whatever their seat.\nIf your seat’s wind is also the round’s wind, you get 2 tai.\nYour seat’s wind changes when the dealer changes, and the round’s wind changes after all four players have been the dealer. Update both on the Compass in Build hand.',
    example: { tiles: '123m 456p 789s WWW CC', winningTile: 'wind-west' },
  },
  {
    ruleId: 'seven-pairs',
    category: 'winning',
    name: 'Seven Pairs',
    localTerm: '七对子',
    badge: '2 tai',
    tai: 2,
    houseRule: true,
    mustKnow:
      'All seven pairs must be different (four of the same tile doesn’t count as two pairs). Seven Pairs has no sets, so you can’t take any discard for a Chi 吃, Pong 碰 or Gang 杠. Every tile, even your winning tile, must be drawn by you from the wall.',
    summary: 'Win with seven pairs, instead of the usual four sets and a pair.',
    howToGet:
      'Go for this hand when your starting tiles already have four or more pairs. Draw every tile yourself, and don’t take any discard.',
    related: [
      { id: 'zi-mo', why: 'You always get this bonus, because you draw every tile.' },
      { id: 'men-qing', why: 'You also get this bonus if your table plays it.' },
    ],
    watchOut:
      'With Seven Pairs you always get Zi Mo 自摸 (+1 tai), and Men Qing 门清 (+1 tai) if your table plays that rule.\nIf your tiles are all from one suit, or one suit plus winds and dragons, you also get Full Colour or Half Colour.',
    example: { tiles: '11m 33m 55p 77p 99s 22s EE', winMethod: 'selfDraw' },
  },
  {
    ruleId: 'thirteen-wonders',
    category: 'winning',
    name: 'Thirteen Wonders',
    localTerm: '十三幺',
    badge: '13 tai',
    tai: 13,
    summary:
      'Collect one each of these 13 tiles: the 1 and 9 of each suit, the four winds and the three dragons. Then add a second copy of any one of them, as your pair.',
    howToGet: 'Go for this hand when your starting tiles include nine or more of these tiles. Throw away everything else.',
    mustKnow: 'You can’t take any discard except your winning tile.',
    related: [
      { id: 'terminals', why: 'A smaller hand made only of 1s and 9s.' },
      { id: 'all-honours', why: 'Another tai limit hand, made only of winds and dragons.' },
    ],
    watchOut:
      'It’s paid like a self-draw, even if you won on a discard: all three players pay you.\nIf your tai limit is lower than 13, you get the limit instead.',
    example: { tiles: '119m 19p 19s ESWNCFP' },
  },
  {
    ruleId: 'four-great-blessings',
    category: 'winning',
    name: 'Four Great Blessings',
    localTerm: '大四喜',
    badge: '5 tai',
    tai: 5,
    summary: 'Make a Pong 碰 (or Gang 杠) of each of the four winds.',
    howToGet:
      'Keep any pairs of winds, and take each Pong 碰 when you can. Once you lay two wind Pongs 碰 face up, others will stop throwing winds.',
    related: [
      { id: 'four-lesser-blessings', why: 'The smaller hand, when the fourth wind is only a pair.' },
      { id: 'seat-wind', why: 'What a Pong 碰 of one wind is worth.' },
    ],
    watchOut:
      'You win as soon as you lay your fourth wind Pong 碰 face up.\nIf your pair is a pair of dragons, it is also All Honours. If all four sets are Gangs 杠, it is also Eighteen Arhats. Either one pays your tai limit.',
    example: { tiles: 'EEE SSS WWW 55m NNN', winningTile: 'wind-north' },
  },
  {
    ruleId: 'four-lesser-blessings',
    category: 'winning',
    name: 'Four Lesser Blessings',
    localTerm: '小四喜',
    badge: '2 tai',
    tai: 2,
    summary: 'Make Pongs 碰 of three winds, and use the fourth wind as your pair.',
    howToGet: 'Collect Pongs 碰 of three winds, and keep a pair of the fourth.',
    related: [
      { id: 'seat-wind', why: 'What a Pong 碰 of one wind is worth.' },
      { id: 'four-great-blessings', why: 'The bigger hand, when the fourth wind is a Pong 碰 too.' },
    ],
    watchOut:
      'Your seat’s wind and the round’s wind don’t give extra tai in this hand. You can still get Half Colour if your other tiles are in one suit.',
    example: { tiles: 'EEE SSS WWW 123m NN' },
  },
  {
    ruleId: 'hidden-treasure',
    category: 'winning',
    name: 'Hidden Treasure',
    localTerm: '四暗刻',
    badge: 'tai limit',
    mustKnow:
      'You must draw the winning tile yourself, as well as the tiles for all four Pongs 碰. If someone throws the winning tile, you win an ordinary hand instead, even when it only finishes your pair.',
    summary: 'Make four Pongs 碰 and a pair, drawing every tile of the four Pongs 碰 yourself. A concealed Gang 杠 counts as a Pong 碰.',
    howToGet: 'If you hold four pairs or Pongs 碰 early on, stop taking discards and wait to draw the missing tiles yourself.',
    related: [
      { id: 'pongpong-hu', why: 'The ordinary hand you get when the winning tile is a discard.' },
      { id: 'gang-payout', why: 'A concealed Gang 杠 counts as a Pong 碰 here, and also pays right away.' },
    ],
    watchOut: 'You get your tai limit, so flowers, animals and other bonuses don’t add to it.',
    example: { tiles: '111m 222p 333s 444m 55p', winMethod: 'selfDraw' },
  },
  {
    ruleId: 'all-honours',
    category: 'winning',
    name: 'All Honours',
    localTerm: '字一色',
    badge: 'tai limit',
    summary: 'Use only winds and dragons.',
    howToGet: 'Only go for this hand when your starting tiles include several pairs of winds and dragons.',
    related: [
      { id: 'four-great-blessings', why: 'Four wind Pongs 碰 and a dragon pair make this hand too.' },
      { id: 'three-great-scholars', why: 'Another dragon hand, worth 5 tai.' },
    ],
    watchOut: 'You get your tai limit, so flowers and animals don’t add anything.',
    example: { tiles: 'EEE SSS CCC FFF NN' },
  },
  {
    ruleId: 'eighteen-arhats',
    category: 'winning',
    name: 'Eighteen Arhats',
    localTerm: '十八罗汉',
    badge: 'tai limit',
    summary: 'Make four Gangs 杠 (four of the same tile) and a pair.',
    howToGet: 'This is extremely rare, because you need four Gangs 杠 in one hand.',
    related: [
      { id: 'gang-payout', why: 'Each Gang 杠 also pays you right away.' },
      { id: 'gangs', why: 'How a Gang 杠 works, and when not to make one.' },
    ],
    watchOut: 'You also get paid right away for each Gang 杠.',
    example: {
      tiles: '99s',
      declared: [
        { kind: 'gang', tile: 'char-1' },
        { kind: 'gang', tile: 'circle-5' },
        { kind: 'concealedGang', tile: 'bamboo-3' },
        { kind: 'concealedGang', tile: 'wind-east' },
      ],
    },
  },
  {
    ruleId: 'eight-flowers',
    category: 'winning',
    name: 'Eight Flowers',
    localTerm: '八花',
    badge: 'tai limit',
    summary:
      'Collect all eight flowers and you win instantly. You can also win with seven flowers: if another player draws the eighth flower, you can take it from them and win.',
    howToGet: 'Once you hold seven flowers, watch for another player drawing the eighth. Say so right away, and take it.',
    alsoCalled: ['Seven Flowers and a Robbed Flower', '抢花'],
    alsoIds: ['robbed-flower'],
    related: [
      { id: 'seat-flower', why: 'What each flower is worth when you don’t have all eight.' },
      { id: 'flower-pair', why: 'Pairs of flowers also pay you right away.' },
    ],
    watchOut:
      'Your other tiles don’t matter. You get your tai limit. All eight flowers are paid like a self-draw: all three players pay you. Seven flowers and a robbed eighth are paid like any win on a discard, with the player you took the flower from as the shooter.\nFor the seven-flower win, switch on “I robbed the eighth flower” in the calculator.',
    example: { bonus: ALL_FLOWERS },
  },

  // ---- Bonus tai, then how to play
  {
    ruleId: 'zi-mo',
    category: 'bonus',
    name: 'Zi Mo',
    localTerm: '自摸',
    badge: '+1 tai',
    tai: 1,
    summary: 'Win by drawing your winning tile from the wall yourself.',
    howToGet: 'Aim for a hand that several different tiles could finish, so you are more likely to draw one of them.',
    related: [
      { id: 'men-qing', why: 'The extra tai for never taking a discard.' },
      { id: 'who-pays', why: 'All three players pay you when you draw the winning tile.' },
    ],
    watchOut: 'All three players pay you, not just one.',
    example: { tiles: '123m 456p 789s 55p', declared: [{ kind: 'pong', tile: 'bamboo-2' }], winMethod: 'selfDraw' },
  },
  {
    ruleId: 'men-qing',
    category: 'bonus',
    name: 'Men Qing',
    localTerm: '门清',
    badge: '+1 tai',
    tai: 1,
    houseRule: true,
    summary: 'Win without ever taking another player’s discard. You must draw your winning tile yourself.',
    howToGet: 'Don’t take any discards, even useful ones. Make all your sets with tiles you draw. A concealed Gang 杠 is fine.',
    related: [
      { id: 'zi-mo', why: 'You also get this bonus, because you draw the winning tile.' },
      { id: 'taking-tiles', why: 'Taking a discard for a Chi 吃, Pong 碰 or Gang 杠 rules this bonus out.' },
    ],
    watchOut: 'You always get Zi Mo 自摸 as well, so Men Qing 门清 is 2 tai in total.',
    example: { tiles: PLAIN_HAND, winMethod: 'selfDraw' },
  },
  {
    ruleId: 'robbing-the-gang',
    category: 'bonus',
    name: 'Robbing the Gang',
    localTerm: '抢杠',
    badge: '+1 tai',
    tai: 1,
    summary:
      'Another player adds a tile to their Pong 碰 to make a Gang 杠. If that tile would complete your winning hand, you can take it and win.',
    howToGet: 'Watch for players adding a fourth tile to their Pong 碰. If it’s your winning tile, say so right away.',
    related: [
      { id: 'gang-payout', why: 'What a Gang 杠 is and what it pays.' },
      { id: 'gangs', why: 'How a Pong 碰 becomes a Gang 杠.' },
    ],
    watchOut: 'To count this in the calculator, switch on “Robbed a Gang” on the red card.',
    example: { tiles: PLAIN_HAND, winningTile: 'circle-5', robbedGang: true },
  },
  {
    ruleId: 'seat-flower',
    category: 'bonus',
    name: 'Flowers',
    localTerm: '正花',
    badge: '+1 tai',
    tai: 1,
    summary:
      'Each flower is numbered 1 to 4, in red and in blue, and each number belongs to a seat: 1 East 東, 2 South 南, 3 West 西, 4 North 北. A flower with your seat’s number is 1 tai. For example, if you’re West, both number 3 flowers (the red and the blue) are yours.\nAll four flowers of one colour (red or blue) are 2 tai in all. That includes your own flower’s 1 tai, so it isn’t added on top.',
    alsoCalled: ['Your Flower', 'Four Flowers of One Colour', '一台花'],
    alsoIds: ['flower-set'],
    related: [
      { id: 'flower-pair', why: 'Pairs of flowers also pay you right away.' },
      { id: 'ping-hu', why: 'Any flower turns Ping Hu 平胡 into Smelly Ping Hu 臭平胡.' },
      { id: 'eight-flowers', why: 'Collecting all eight flowers wins the hand at once.' },
    ],
    watchOut:
      'Flowers with another seat’s number give you no tai, but they still turn Ping Hu 平胡 (4 tai) into Smelly Ping Hu 臭平胡 (1 tai).\nBoth flowers with the same number, or all four flowers of one colour, also pay you right away.',
    example: { tiles: PLAIN_HAND, bonus: [WEST_FLOWER] },
  },
  {
    ruleId: 'animal',
    category: 'bonus',
    name: 'Animals',
    localTerm: '动物',
    badge: '+1 tai',
    tai: 1,
    summary:
      'Each animal (cat 猫, rat 鼠, rooster 鸡 or centipede 蜈蚣) is worth 1 tai, no matter where you sit. All four together are 1 more tai: 5 tai in all.',
    alsoCalled: ['All Four Animals'],
    alsoIds: ['all-animals'],
    related: [{ id: 'animal-pair', why: 'Pairs of animals also pay you right away.' }],
    watchOut:
      'These tai only count if you win.\nCat with rat, or rooster with centipede, also pays you right away, whether or not you win.',
    example: { tiles: PLAIN_HAND, bonus: ANIMALS },
  },
  {
    ruleId: 'gang-payout',
    category: 'instant',
    name: 'Gang',
    localTerm: '杠',
    badge: 'instant payout',
    summary:
      'Make a Gang, and everyone pays you right away, even if you don’t win. A concealed Gang, where you drew all four tiles, pays twice as much.',
    howToGet: 'Make a Gang when you hold three of a tile and anyone throws the fourth, or when you draw the fourth yourself.',
    related: [
      { id: 'gangs', why: 'How to make a Gang 杠, and when not to.' },
      { id: 'eighteen-arhats', why: 'Four Gangs 杠 in one hand pay the tai limit.' },
    ],
    watchOut: 'A Gang has no tai of its own. How a Gang works, and when not to make one, is in How to play.',
  },
  {
    ruleId: 'animal-pair',
    category: 'instant',
    name: 'Animal Pairs',
    localTerm: '咬到',
    badge: 'instant payout',
    summary: 'Get the cat 猫 with the rat 鼠, or the rooster 鸡 with the centipede 蜈蚣, and everyone pays you right away.',
    related: [
      { id: 'animal', why: 'Each animal is also 1 tai if you win.' },
      { id: 'instant-payouts', why: 'Everything that pays you right away.' },
    ],
    watchOut:
      'Each animal is also 1 tai if you win.\nIf you were dealt both animals of the pair in your starting tiles, the payout is double (An Yao 暗咬), if your table plays that rule.',
  },
  {
    ruleId: 'flower-pair',
    category: 'instant',
    name: 'Flower Pairs',
    localTerm: '咬到',
    badge: 'instant payout',
    summary:
      'Get both flowers with the same number, one red and one blue, and you get paid right away. If it’s your seat’s number, everyone pays you. If it’s another seat’s number, only that player pays you (the player sitting in that seat).',
    related: [
      { id: 'seat-flower', why: 'Which flower numbers belong to which seat.' },
      { id: 'instant-payouts', why: 'Everything that pays you right away.' },
    ],
    watchOut:
      'A pair with your own seat’s number is also 1 tai for each flower. Flowers with another seat’s number give you no tai.\nIf you were dealt both flowers of the pair in your starting tiles, the payout is double (An Yao 暗咬), if your table plays that rule.',
  },
  // Seats, claiming and bonus tiles follow thesmartlocal.com/read/mahjong-rules-singapore; claim order, the Gang
  // replacement and the unplayed last tiles follow singaporemahjongclub.com/scoring-guide and singaporemahjongrules.com.
  // Drawing the tiles, and winning off a discard that makes the pair, follow the pictures in the TheSmartLocal article. how the deal and winds
  // move follows sgmahjong.com/rules.html. Sites disagree on what happens when nobody wins, so that is left out
  {
    ruleId: 'agree-house-rules',
    category: 'howToPlay',
    name: 'Agree the house rules first',
    badge: 'tip',
    callout: true,
    summary:
      'Agree the stakes, the tai limit and any optional house rules (such as Seven Pairs) before you start, so nobody argues about them later.',
    watchOut: 'Changing any of them halfway through changes the totals.',
  },
  {
    ruleId: 'the-tiles',
    category: 'howToPlay',
    name: 'The tiles',
    badge: 'basics',
    summary:
      'There are 148 tiles: 108 in three suits (Characters, Circles and Bamboos, numbered 1 to 9, four of each tile), 16 winds (four each of East, South, West and North), 12 dragons (four each of red, green and white), 8 flowers and 4 animals.',
    note: 'The 1 Bamboo is drawn as a bird. It is not one of the animals.',
    watchOut: 'The 1 Bamboo is drawn as a bird. It is not one of the animals.',
  },
  {
    ruleId: 'seats-and-turns',
    category: 'howToPlay',
    name: 'Setting up',
    badge: 'basics',
    summary: 'Before the first hand, choose seats and build the wall.',
    steps: [
      {
        title: 'Pick seats',
        text: 'Everyone rolls the dice, and the highest roll is East, the dealer. The seats then go **anticlockwise** from East: South is on East’s **right**, West is opposite East, and North is on East’s **left**.',
      },
      {
        title: 'Build the wall',
        text: 'Mix all the tiles face down. Each player then builds a wall in front of them, stacking the tiles two high. East and West build 19 stacks each, and South and North build 18 stacks each.',
      },
    ],
    note: 'Set your seat on the Compass, and change it when the dealer changes. Your seat decides which wind and flowers score.',
    watchOut: 'Set your seat on the Compass, because your seat decides which winds and flowers score for you.',
  },
  {
    ruleId: 'next-dealer',
    category: 'howToPlay',
    name: 'Who deals next',
    badge: 'basics',
    summary:
      'If East wins: East deals again, and nothing changes.\nIf someone else wins: the player on East’s **right** becomes the new East, so every wind moves on by one (South becomes East, West becomes South, North becomes West, and East becomes North). Nobody changes chairs.\nAfter all four players have been the dealer, the round’s wind moves on to the next wind (East, then South, then West, then North).',
    watchOut: 'When your seat’s wind or the round’s wind changes, update the Compass in Build hand.',
  },
  {
    ruleId: 'drawing-tiles',
    category: 'howToPlay',
    name: 'Drawing your tiles',
    badge: 'basics',
    summary: 'Tiles come off the wall going **clockwise**, but players take turns **anticlockwise**.',
    steps: [
      { title: 'Roll the dice', text: 'East rolls three dice and adds them up. Some tables use two.' },
      {
        title: 'Pick a player',
        text: 'Count that many players **anticlockwise** round the table, with East as 1 (East 1, South 2, West 3, North 4, East 5, and so on). For example, 10 lands on South.',
      },
      {
        title: 'Find the spot',
        text: 'That player counts the same number of stacks (each stack is 2 tiles) along their own wall, starting from the **right** end of it. Tiles are taken from the next stack after the last one counted.',
      },
      {
        title: 'Take 4 at a time',
        text: 'Tiles are taken **clockwise**: along that wall, then on to the next wall. Each player takes 4 tiles (2 stacks) at a time, East first, then South, West and North, which is **anticlockwise** round the table. Do this three times, so everyone has 12.',
      },
      {
        title: 'Take 1 more',
        text: 'Each player takes one more tile, in the same order, so everyone has 13. These 13 are your starting tiles, before you replace any flowers or animals.',
      },
      {
        title: 'East starts',
        text: 'East takes one more tile (14 in total), then throws one tile away to start. Turns then go **anticlockwise**: next is the player on East’s right.',
      },
    ],
    watchOut: 'Tables differ on small details here, such as which way the count goes, so agree on them before you start.',
  },
  {
    ruleId: 'taking-tiles',
    category: 'howToPlay',
    name: 'Taking a tile',
    badge: 'basics',
    summary:
      'There are four ways to get a tile. When you use another player’s discard, lay that set face up in front of you.\nIf two players want the same discard, winning comes first, then Pong 碰 or Gang 杠, then Chi 吃.',
    ways: [
      { title: 'Draw from the wall', text: 'On your turn, take the next tile from the wall and keep it hidden from the other players.' },
      {
        title: 'Chi 吃',
        text: 'Take the discard of the player on your **left** only (the player just before you), to complete a run of three in a row of one suit, like 3-4-5.',
        picture: 'taking-chi',
      },
      {
        title: 'Pong 碰 or Gang 杠',
        text: 'Take a discard from **any** player, to make three or four of the same tile, using tiles you already hold: two for a Pong 碰, three for a Gang 杠.',
        picture: 'taking-pong',
      },
      {
        title: 'To win',
        text: 'Take a discard from **any** player if it completes your winning hand, even if it only finishes your pair.',
        picture: 'taking-win',
      },
    ],
    tips: [
      'Rearrange the tiles in your hand as you play, for example by grouping tiles of the same suit together. It helps you spot a set you missed.',
    ],
    related: [{ id: 'men-qing', why: 'If your table plays Men Qing 门清 (+1 tai), taking a discard rules it out.' }],
    watchOut:
      'Men Qing 门清 is an optional +1 tai bonus for never taking a discard. If your table plays it, taking a discard for a Chi 吃, Pong 碰 or Gang 杠 rules it out for that hand.',
  },
  {
    ruleId: 'drawing-bonus-tiles',
    category: 'howToPlay',
    name: 'Flowers and animals',
    badge: 'basics',
    summary:
      'Whenever you get a flower or an animal, put it face up in front of you, then take a replacement tile from the **other end** of the wall (the end you don’t normally draw from).\nDo the same for any flower or animal in your starting tiles: put it face up and take a replacement before play starts.',
    related: [
      { id: 'seat-flower', why: 'Which flowers score tai for you.' },
      { id: 'animal', why: 'Every animal scores 1 tai.' },
      { id: 'ping-hu', why: 'Why one flower or animal spoils this hand.' },
    ],
    watchOut: 'Even one flower or one animal turns Ping Hu 平胡 into Smelly Ping Hu 臭平胡.',
  },
  {
    ruleId: 'hand-ends',
    category: 'howToPlay',
    name: 'When a hand ends',
    badge: 'basics',
    summary:
      'A hand ends when someone wins. If nobody has won when only about 15 tiles are left in the wall, the hand also ends, with no winner.',
    watchOut: 'The last 15 or so tiles in the wall are never drawn. For the next hand, mix all the tiles and build the wall again.',
  },
  {
    ruleId: 'chicken-hand',
    category: 'howToPlay',
    name: 'The 1-tai minimum',
    localTerm: '鸡胡',
    badge: '1 tai',
    summary: 'A hand worth 0 tai can’t win: you need at least 1 tai. Such a hand is called a chicken hand.',
    related: [
      { id: 'dragon-pong', why: 'An easy way to reach 1 tai.' },
      { id: 'zi-mo', why: 'Drawing the winning tile yourself is +1 tai.' },
      { id: 'seat-flower', why: 'A flower with your seat’s number is 1 tai.' },
    ],
    note: 'Easy ways to reach 1 tai: a flower with your seat’s number, a self-drawn win, or a Pong 碰 of a dragon.',
    watchOut:
      'A flower with your seat’s number, drawing the winning tile yourself, and a Pong 碰 of a dragon each give you 1 tai. The calculator tells you if your hand has 0 tai.',
  },
  {
    ruleId: 'max-tai',
    category: 'howToPlay',
    name: 'The tai limit',
    badge: 'tai limit',
    summary:
      'Your table decides the most tai a hand can be worth, usually 5 (some play 6, 8, 10 or 13). A hand worth more is paid as if it were worth the limit.',
    note: 'Instant payouts are never capped.',
    watchOut:
      'You can change the limit in Table settings. If your hand was worth more, the red card says “tai limit reached”. Instant payouts have no limit.',
  },
  {
    ruleId: 'table-stakes',
    category: 'howToPlay',
    name: 'Stakes',
    badge: 'basics',
    summary:
      'Your table’s stakes are two amounts, like $1 / $2 or 30¢ / 60¢. The first is what each player who didn’t throw the winning tile pays you for a 1-tai win. The second is what the shooter (the player who threw the winning tile) pays you, or what everyone pays you if you draw the winning tile yourself.\nEach extra tai doubles the amounts, up to your tai limit. The 30¢ / 60¢ table rises a little more gently than doubling.',
    watchOut: 'Pick yours in Table settings, which also shows what each tai pays.',
    related: [{ id: 'who-pays', why: 'Whether everyone pays you, or only the shooter.' }],
  },
  {
    ruleId: 'who-pays',
    category: 'howToPlay',
    name: 'Who pays',
    badge: 'basics',
    summary:
      'If you draw your winning tile, all three players pay you.\nIf someone throws it, that player is the shooter, and tables differ: either everyone pays you and the shooter pays more, or only the shooter pays (“shooter pays”).',
    related: [{ id: 'zi-mo', why: 'Winning by drawing the tile yourself.' }],
    watchOut: 'In Table settings, choose which of these two your table plays.',
  },
  {
    ruleId: 'instant-payouts',
    category: 'howToPlay',
    name: 'Instant payouts',
    badge: 'paid instantly',
    summary:
      'A few things pay you right away, even if you don’t win: a Gang 杠, cat with rat or rooster with centipede, and both flowers with the same number.\nAll three other players pay you, except for a pair of flowers with another seat’s number: only the player in that seat pays you.',
    related: [
      { id: 'gang-payout', why: 'A Gang 杠, and how a concealed Gang pays double.' },
      { id: 'animal-pair', why: 'Cat with rat, and rooster with centipede.' },
      { id: 'flower-pair', why: 'Both flowers with the same number.' },
    ],
    watchOut:
      'These are paid on top of your hand’s payout. Use the “Add to total” switch in the receipt (press “See who pays”) to include them in what you collect.',
  },
  {
    ruleId: 'gangs',
    category: 'howToPlay',
    name: 'Gangs 杠',
    badge: '0 tai',
    summary:
      'A Gang 杠 is four of the same tile, and counts as one set, like a Pong 碰. After making a Gang, take an extra tile from the **other end** of the wall.\nIf you already have a Pong 碰 face up, you can turn it into a Gang only with the fourth tile when you draw it yourself, not with someone’s discard.',
    tips: [
      'A concealed Gang (you drew all four tiles) pays you twice as much as a Gang made with someone’s discard.',
      'Think before you make a Gang with number tiles: it uses all four tiles in one set. If you have 6-6-6-6 and 7-8, keep one 6 out of the Gang so you can use it in a run of 6-7-8 instead.',
    ],
    related: [{ id: 'gang-payout', why: 'What a Gang 杠 pays you right away.' }],
    watchOut:
      'A Gang scores the same as a Pong 碰, but you are paid for it right away. In the calculator, add it with the Gang button so it counts as one set.',
  },

  // ---- Tips
];

const BY_ID = new Map(GUIDE_ENTRIES.flatMap((entry) => [entry.ruleId, ...(entry.alsoIds ?? [])].map((id) => [id, entry] as const)));

/**
 * The order the Guide lists ways to win: similar cards side by side, so they are easy to compare, the most common group
 * first and the most common card first within each group. The odds on Full Colour (1 in 32), Robbing the Gang (1 in 320),
 * Thirteen Wonders (1 in 2,464), All Honours (once every 5,200 rounds) and Four Great Blessings (1 in 57,856), and Ping Hu
 * and Half Colour as the most common wins, are from Seedly's Singapore mahjong guide
 * (blog.seedly.sg/mahjong-probability-guide-singapore). Pongpong Hu is put ahead of Half Colour from experience of play:
 * Seedly gives no figure for it. The rest is judgment of how often a hand comes up, and how hard it is to collect.
 */
const WAY_GROUPS = [
  // sets of any tiles
  ['ping-hu', 'pongpong-hu', 'hidden-treasure'],
  // one suit
  ['half-colour', 'full-colour'],
  // how you won
  ['zi-mo', 'men-qing'],
  // gangs, then flowers, then animals: the order the instant payouts come up in (a flower pair pays on any of four numbers, so it
  // comes up more than an animal pair). A Gang is far more common than robbing one
  ['gang-payout', 'robbing-the-gang', 'eighteen-arhats'],
  ['seat-flower', 'flower-pair', 'eight-flowers'],
  ['animal', 'animal-pair'],
  // the plain dragon and wind Pongs, then the hands made of dragons and of winds (lesser before great), then All Honours,
  // made of both
  [
    'dragon-pong',
    'seat-wind',
    'three-lesser-scholars',
    'three-great-scholars',
    'four-lesser-blessings',
    'four-great-blessings', // 1 in 57,856 (Seedly)
    'all-honours', // once every 5,200 rounds (Seedly)
  ],
  // the rare ones last: Seven Pairs, then the hands of 1's and 9's, with Thirteen Wonders (1 in 2,464), which is made of them
  ['seven-pairs', 'half-terminals', 'terminals', 'thirteen-wonders'],
] as const;

/** Every way to win, in the order the Guide lists them */
export const WAYS_TO_WIN: readonly GuideEntry[] = WAY_GROUPS.flat().map((id) => requireGuideEntry(id));

/** The Guide entry for a rule id, as on a tai line. */
export function guideEntry(ruleId: string): GuideEntry | undefined {
  return BY_ID.get(ruleId);
}

/** The Guide entry for a rule id the code knows is there (a list of ids written here): a missing one throws, saying which. */
export function requireGuideEntry(ruleId: string): GuideEntry {
  const entry = BY_ID.get(ruleId);
  if (!entry) throw new Error(`No Guide entry for ${ruleId}`);
  return entry;
}
