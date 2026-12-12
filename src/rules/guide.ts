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
  /** Cards to point to, shown as See also: what it is part of, or a step up or down from */
  related?: string[];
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
      'To win with someone’s discard, you must be waiting on two sides. For example, with 4-5 you can win with a 3 or a 6. If you draw the winning tile yourself, this rule doesn’t apply.',
    summary:
      'Make four Chis 吃 (runs like 3-4-5) and a pair, and hold no flowers or animals. Even one flower or animal makes it Smelly Ping Hu 臭平胡, worth only 1 tai.',
    tips: [
      'Look at how many flowers and animals are already out. If there are only a few, you may still draw one, so going for Pongs 碰 or one colour is safer.',
    ],
    howToGet: 'Keep tiles that sit next to each other, like 4-5. Throw away winds and dragons early.',
    alsoCalled: ['Smelly Ping Hu', '臭平胡'],
    alsoIds: ['smelly-ping-hu'],
    related: ['seat-flower', 'full-colour'],
    watchOut:
      'The pair can’t be a dragon, your seat’s wind or the round’s wind. Some tables allow the round’s wind, and you can turn that on in Table settings.\nSmelly Ping Hu is 1 tai, plus 1 tai for each animal and each flower with your seat’s number. So it’s often worth more than 1 tai.',
    example: { tiles: '234m 456p 678s 345s 55p', winningTile: 'char-4' },
    contrasts: [
      {
        label: 'The same hand with a flower is Smelly Ping Hu: 1 tai.',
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
    howToGet: 'Try it when you already have two or three pairs. Each pair only needs one more tile, and you can take it from any player.',
    related: ['hidden-treasure', 'half-colour', 'full-colour'],
    watchOut:
      'With Half Colour you get 4 tai, and with Full Colour 6 tai.\nWin by self-draw with all four Pongs 碰 concealed, and it becomes Hidden Treasure, which pays your tai limit.',
    example: { tiles: '111m 555p 999s NNN SS', winningTile: 'wind-north' },
  },
  {
    ruleId: 'half-colour',
    category: 'winning',
    name: 'Half Colour',
    localTerm: '混一色',
    badge: '2 tai',
    tai: 2,
    summary: 'All your tiles are from one suit (Characters, Circles or Bamboos), mixed with some winds or dragons.',
    howToGet: 'Try it when most of your tiles are in one suit. Throw away the other two suits, but keep winds and dragons.',
    related: ['full-colour', 'pongpong-hu', 'dragon-pong'],
    watchOut:
      'A Pong 碰 of dragons or of your seat’s wind gives you extra tai.\nIf all your sets are Pongs 碰, you also get 2 tai for Pongpong Hu 对对胡.',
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
    howToGet: 'Try it when 8 or more of your tiles are in one suit. Other players may notice that you never throw that suit.',
    related: ['half-colour', 'ping-hu', 'pongpong-hu'],
    watchOut:
      'All Chis 吃 and no flowers or animals: it is also Ping Hu 平胡, so 4 + 4 = 8 tai in total. Ping Hu’s two-sided wait rule still applies.\nAll Chis 吃 but you hold a flower or animal: it is Smelly Ping Hu instead, so 4 + 1 = 5 tai, plus any tai the flower or animal gives.\nAll Pongs 碰: it is also Pongpong Hu 对对胡, so 4 + 2 = 6 tai in total.\nYou can’t get more than your tai limit.',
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
    summary: 'Use only 1s, 9s, winds and dragons: no tiles from 2 to 8.',
    howToGet: 'Try it when you start with many 1s, 9s, winds and dragons. Throw away your 2s to 8s.',
    related: ['terminals', 'half-colour'],
    watchOut:
      'It’s 2 tai in total. These hands can only be Pongs 碰 (a Chi 吃 needs a 2 to 8), but Pongpong Hu 对对胡 doesn’t add on top.\nPongs 碰 of dragons or of your seat’s wind still add their own tai.',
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
    howToGet: 'This one is very rare. Only try it if you already have several pairs of 1s and 9s.',
    related: ['half-terminals', 'pongpong-hu'],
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
    howToGet: 'Keep a pair of dragons. When anyone throws the third one, take it.',
    related: ['three-lesser-scholars', 'three-great-scholars'],
    watchOut:
      'This is an easy way to get the 1 tai you need to win.\nTwo dragon Pongs 碰 and a pair of the third dragon make Three Lesser Scholars.',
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
    howToGet: 'If you have two pairs of dragons, keep the third dragon too. Take each Pong 碰 when you can.',
    related: ['dragon-pong', 'three-great-scholars'],
    watchOut: 'It’s 2 tai in total. Your two dragon Pongs 碰 don’t give extra tai.',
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
    howToGet: 'After you show two dragon Pongs 碰, others will stop throwing the third dragon. You may need to draw it yourself.',
    related: ['dragon-pong', 'three-lesser-scholars'],
    watchOut:
      'You win as soon as you have all three Pongs 碰, even if the rest of your hand isn’t finished.\nIt’s 5 tai for all three together, not 1 tai each. If the rest of your hand is complete, hands like Pongpong Hu 对对胡 add on top.',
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
    howToGet: 'Keep a pair of a wind that scores for you. When anyone throws the third one, take it.',
    alsoCalled: ['Seat Wind', 'Round Wind'],
    alsoIds: ['round-wind'],
    related: ['four-lesser-blessings', 'four-great-blessings', 'dragon-pong'],
    watchOut:
      'The round’s wind starts as East, and a Pong 碰 of it scores for every player, whatever their seat.\nIf your seat’s wind is also the round’s wind, you get 2 tai.\nYour seat’s wind changes when the dealer changes, and the round’s wind changes after all four players have dealt. Update both on the Compass.',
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
      'All seven pairs must be different (four of the same tile doesn’t count as two pairs). Seven Pairs has no sets, so you can’t take any discard for a Chi 吃, Pong 碰 or Gang 杠. Every tile, even your winning tile, must be drawn by you.',
    summary: 'Win with seven pairs, instead of the usual four sets and a pair.',
    howToGet: 'Try it when you start with four or more pairs. Draw every tile yourself, and don’t take any discard.',
    related: ['zi-mo', 'men-qing'],
    watchOut:
      'You always get Zi Mo 自摸 with it, and Men Qing 门清 if your table plays it.\nIf all your tiles are in one suit, you also get Half Colour or Full Colour.',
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
    howToGet: 'Try it when you start with nine or more of these tiles. Throw away everything else.',
    mustKnow: 'You can’t take any discard except your winning tile.',
    related: ['terminals', 'all-honours'],
    watchOut:
      'It’s paid like a self-draw, even if you won on a discard: all three players pay you.\nIf your tai limit is lower than 13, you get the limit.',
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
    howToGet: 'Keep any pairs of winds, and take each Pong 碰 when you can. After you show two, others will stop throwing winds.',
    related: ['four-lesser-blessings', 'seat-wind'],
    watchOut:
      'You win as soon as you lay down your fourth wind Pong 碰.\nIf your pair is a pair of dragons, it is also All Honours. If all four sets are Gangs 杠, it is also Eighteen Arhats. Either one pays your tai limit.',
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
    related: ['seat-wind', 'four-great-blessings'],
    watchOut:
      'Your seat’s wind and the round’s wind don’t give extra tai. You can still get Half Colour if your other tiles are in one suit.',
    example: { tiles: 'EEE SSS WWW 123m NN' },
  },
  {
    ruleId: 'hidden-treasure',
    category: 'winning',
    name: 'Hidden Treasure',
    localTerm: '四暗刻',
    badge: 'tai limit',
    mustKnow:
      'You must draw the winning tile yourself too. If someone throws it, the hand is an ordinary one, even when it finishes your pair.',
    summary: 'Make four Pongs 碰 and a pair, drawing the tiles for all four yourself. A concealed Gang 杠 counts as a Pong 碰.',
    howToGet: 'If you have four pairs or Pongs 碰 early on, stop taking discards and wait to draw the tiles yourself.',
    related: ['pongpong-hu', 'gang-payout'],
    watchOut: 'You get your tai limit, so nothing else adds to it.',
    example: { tiles: '111m 222p 333s 444m 55p', winMethod: 'selfDraw' },
  },
  {
    ruleId: 'all-honours',
    category: 'winning',
    name: 'All Honours',
    localTerm: '字一色',
    badge: 'tai limit',
    summary: 'Use only winds and dragons.',
    howToGet: 'Only try it when you start with several pairs of winds and dragons.',
    related: ['four-great-blessings', 'three-great-scholars'],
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
    related: ['gang-payout', 'gangs'],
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
      'Collect all eight flowers and you win instantly. You also win with seven flowers if another player draws the eighth and you take it.',
    howToGet: 'Once you have seven flowers, watch what others draw. If someone draws the eighth, take it right away.',
    alsoCalled: ['Seven Flowers and a Robbed Flower', '抢花'],
    alsoIds: ['robbed-flower'],
    related: ['seat-flower', 'flower-pair'],
    watchOut:
      'Your other tiles don’t matter. You get your tai limit, paid like a self-draw: all three players pay you.\nFor the seven-flower win, switch on “I robbed the eighth flower” in the calculator.',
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
    howToGet: 'Try to build a hand that many different tiles can finish. That gives you a better chance of drawing one.',
    related: ['men-qing', 'who-pays'],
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
    related: ['zi-mo', 'taking-tiles'],
    watchOut: 'You always get Zi Mo 自摸 with it, so that’s 2 tai in total.',
    example: { tiles: PLAIN_HAND, winMethod: 'selfDraw' },
  },
  {
    ruleId: 'robbing-the-gang',
    category: 'bonus',
    name: 'Robbing the Gang',
    localTerm: '抢杠',
    badge: '+1 tai',
    tai: 1,
    summary: 'Another player adds a tile to their Pong 碰 to make a Gang 杠. If you need that tile to win, you can take it.',
    howToGet: 'Watch for players adding a fourth tile to their Pong 碰. If it’s your winning tile, call it right away.',
    related: ['gang-payout', 'gangs'],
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
      'A flower with your seat’s number is 1 tai: 1 East 東, 2 South 南, 3 West 西, 4 North 北. For example, if you’re West, both number 3 flowers are yours.\nAll four flowers of one colour are 2 tai in all, and your own flower’s 1 tai is part of that, not extra.',
    alsoCalled: ['Your Flower', 'Four Flowers of One Colour', '一台花'],
    alsoIds: ['flower-set'],
    related: ['flower-pair', 'ping-hu', 'eight-flowers'],
    watchOut:
      'Flowers with another seat’s number give you no tai, but they still turn Ping Hu 平胡 (4 tai) into Smelly Ping Hu (1 tai).\nBoth flowers with the same number, or all four of a colour, also pay you right away.',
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
    related: ['animal-pair'],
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
    howToGet: 'Make one when you hold three of a tile and anyone throws the fourth, or when you draw the fourth yourself.',
    related: ['gangs', 'eighteen-arhats'],
    watchOut: 'A Gang has no tai of its own. How a Gang works, and when not to make one, is in How to play.',
  },
  {
    ruleId: 'animal-pair',
    category: 'instant',
    name: 'Animal Pairs',
    badge: 'instant payout',
    summary: 'Get the cat 猫 with the rat 鼠, or the rooster 鸡 with the centipede 蜈蚣, and everyone pays you right away.',
    related: ['animal', 'instant-payouts'],
    watchOut:
      'Each animal is also 1 tai if you win.\nIf you had the pair in your starting tiles, it pays double (An Yao 暗咬), if your table plays it.',
  },
  {
    ruleId: 'flower-pair',
    category: 'instant',
    name: 'Flower Pairs',
    badge: 'instant payout',
    summary:
      'Get both flowers with the same number, one red and one blue, and you get paid right away. If it’s your seat’s number, everyone pays you. If it’s another seat’s number, only that player pays you.',
    related: ['seat-flower', 'instant-payouts'],
    watchOut:
      'Your own pair is also 1 tai for each flower. Flowers with another seat’s number give you no tai.\nIf you had the pair in your starting tiles, it pays double (An Yao 暗咬), if your table plays it.',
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
    summary: 'Agree the stakes, tai limit and house rules before you start. It saves arguments later.',
    watchOut: 'Changing them halfway changes the totals.',
  },
  {
    ruleId: 'the-tiles',
    category: 'howToPlay',
    name: 'The tiles',
    badge: 'basics',
    summary:
      'There are 148 tiles. Three suits are numbered 1 to 9, with four of each tile. The rest are winds, dragons, flowers and animals.',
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
        text: 'Everyone rolls the dice. The highest is East, the dealer. South sits on East’s right, then West, then North.',
      },
      {
        title: 'Build the wall',
        text: 'Each player stacks tiles two high in front of them. East and West make rows of 19, South and North rows of 18.',
      },
    ],
    note: 'Set your seat on the Compass, and update it when the deal moves on. It decides which winds and flowers score for you.',
    watchOut: 'Set your seat on the Compass, because it decides which winds and flowers score for you.',
  },
  {
    ruleId: 'next-dealer',
    category: 'howToPlay',
    name: 'Who deals next',
    badge: 'basics',
    summary:
      'If East wins: East deals again, and nothing changes.\nIf someone else wins: the player on East’s right becomes the new East, and everyone’s wind moves along. Nobody changes chairs.\nAfter all four players have been dealer, the round’s wind changes.',
    watchOut: 'When your seat’s wind or the round’s wind changes, update the Compass.',
  },
  {
    ruleId: 'drawing-tiles',
    category: 'howToPlay',
    name: 'Drawing your tiles',
    badge: 'basics',
    summary: 'Tiles come off the wall going clockwise, but players take turns anticlockwise.',
    steps: [
      { title: 'Roll the dice', text: 'East rolls three dice and adds them up. Some tables use two.' },
      { title: 'Pick a player', text: 'Count that many players anticlockwise, with East as 1. For example, 10 lands on South.' },
      {
        title: 'Find the spot',
        text: 'That player counts the same number of stacks on their own wall, starting from the right. Take tiles from just after those.',
      },
      {
        title: 'Take 4 at a time',
        text: 'East first, then the others anticlockwise: each player takes 4 tiles. Do this three times, so everyone has 12.',
      },
      { title: 'Take 1 more', text: 'Everyone takes one more tile, to make 13.' },
      { title: 'East starts', text: 'East takes one extra tile (14), then throws one away. Turns then go to the right.' },
    ],
    watchOut: 'Some tables count the dice a little differently, so check before you start.',
  },
  {
    ruleId: 'taking-tiles',
    category: 'howToPlay',
    name: 'Taking a tile',
    badge: 'basics',
    summary:
      'There are four ways to get a tile. If you use someone’s discard, show that set face up.\nIf two players want the same tile, winning comes first, then Pong 碰 or Gang 杠, then Chi 吃.',
    ways: [
      { title: 'Draw from the wall', text: 'Take one on your turn, and keep it hidden.' },
      { title: 'Chi 吃', text: 'From the player on your left only, to finish a run.', picture: 'taking-chi' },
      { title: 'Pong 碰 or Gang 杠', text: 'From anyone, to match tiles you already have.', picture: 'taking-pong' },
      { title: 'To win', text: 'From anyone, if it’s the last tile you need, even to finish your pair.', picture: 'taking-win' },
    ],
    tips: ['Move your tiles around as you play. You may spot a better set you missed.'],
    related: ['men-qing'],
    watchOut: 'Claiming a discard loses you the Men Qing 门清 bonus.',
  },
  {
    ruleId: 'drawing-bonus-tiles',
    category: 'howToPlay',
    name: 'Flowers and animals',
    badge: 'basics',
    summary:
      'Whenever you get a flower or animal, including any you were dealt, put it face up in front of you, then take a replacement tile from the back of the wall.',
    related: ['seat-flower', 'animal', 'ping-hu'],
    watchOut: 'Any one of them turns Ping Hu 平胡 into Smelly Ping Hu.',
  },
  {
    ruleId: 'hand-ends',
    category: 'howToPlay',
    name: 'When a hand ends',
    badge: 'basics',
    summary: 'A hand ends when someone wins. It also ends when the wall is down to about 15 tiles left, and nobody wins.',
    watchOut: 'Those last tiles are never drawn. Build the wall again for the next hand.',
  },
  {
    ruleId: 'chicken-hand',
    category: 'howToPlay',
    name: 'The 1-tai minimum',
    localTerm: '鸡胡',
    badge: '1 tai',
    summary: 'A hand with no tai can’t win. This is called a chicken hand.',
    related: ['dragon-pong', 'zi-mo', 'seat-flower'],
    note: 'Easy ways to reach 1 tai: a flower with your seat’s number, a self-drawn win, or a Pong 碰 of a dragon.',
    watchOut:
      'A flower with your number, drawing the winning tile yourself or a dragon Pong 碰 each give you 1 tai. The calculator tells you if your hand has none.',
  },
  {
    ruleId: 'max-tai',
    category: 'howToPlay',
    name: 'The tai limit',
    badge: 'tai limit',
    summary:
      'Your table decides the most tai a hand can be worth, usually 5 (some play 6, 8, 10 or 13). A bigger hand only pays that much.',
    note: 'Instant payouts are never capped.',
    watchOut:
      'You can change this in Table settings. If your hand was worth more, the card shows “capped from”. Instant payouts have no limit.',
  },
  {
    ruleId: 'table-stakes',
    category: 'howToPlay',
    name: 'Stakes',
    badge: 'basics',
    summary:
      'Your table’s stakes are two amounts, like $1 / $2 or 30¢ / 60¢. The first is what each player who didn’t throw the winning tile pays you for a 1-tai win. The second is what the shooter (the player who threw the winning tile) pays you, or what everyone pays you if you draw the winning tile yourself.\nEach extra tai doubles the amounts, up to your tai limit. The 30¢ / 60¢ table rises a little more gently.',
    watchOut: 'Pick yours in Table settings, where the table shows what you pay for each tai.',
    related: ['who-pays'],
  },
  {
    ruleId: 'who-pays',
    category: 'howToPlay',
    name: 'Who pays',
    badge: 'basics',
    summary:
      'If you draw your winning tile, all three players pay you.\nIf someone throws it, that player is the shooter. It depends on your table: either everyone pays and the shooter pays more, or only the shooter pays (“shooter pays”).',
    related: ['zi-mo'],
    watchOut: 'Choose which one your table plays in Table settings.',
  },
  {
    ruleId: 'instant-payouts',
    category: 'howToPlay',
    name: 'Instant payouts',
    localTerm: '吃',
    badge: 'paid instantly',
    summary:
      'A few things pay you right away, even if you don’t win: a Gang 杠, cat with rat or rooster with centipede, and both flowers with the same number. Everyone pays you, except for another seat’s flowers: only that player pays you.',
    related: ['gang-payout', 'animal-pair', 'flower-pair'],
    watchOut: 'These are paid on top of your hand. Use the “Add to total” switch to include them in what you collect.',
  },
  {
    ruleId: 'gangs',
    category: 'howToPlay',
    name: 'Gangs 杠',
    badge: '0 tai',
    summary:
      'A Gang is four of the same tile, and counts as one set. After a Gang, take an extra tile from the back of the wall.\nAlready showing a Pong 碰? You can only turn it into a Gang with a fourth tile you draw yourself, not someone’s discard.',
    tips: [
      'A concealed Gang (you drew all four tiles) pays you twice as much as a Gang made with someone’s discard.',
      'Think before you Gang number tiles. If you have 6-6-6-6 and 7-8, keep one 6 so you can also make 6-7-8.',
    ],
    related: ['gang-payout'],
    watchOut: 'A Gang scores the same as a Pong 碰, but you get paid instantly for it. Use the Gang button so it counts as one set.',
  },

  // ---- Tips
];

const BY_ID = new Map(GUIDE_ENTRIES.flatMap((entry) => [entry.ruleId, ...(entry.alsoIds ?? [])].map((id) => [id, entry] as const)));

/**
 * The order the Guide lists ways to win: what comes up most often first, the rare limit hands last. Ping Hu and
 * Half Colour as the most common wins, and the odds on Full Colour (1 in 32), Robbing the Gang (1 in 320), Thirteen
 * Wonders (1 in 2,464) and Four Great Blessings (1 in 57,856), are from Seedly's Singapore mahjong guide
 * (blog.seedly.sg/mahjong-probability-guide-singapore). The rest is ordered by how often a hand comes up in play,
 * which is judgment, and by how hard it is to collect.
 */
const COMMON_FIRST = [
  // in nearly every game: the most common wins, and what comes with the play itself
  'ping-hu',
  'half-colour',
  'zi-mo',
  'seat-flower',
  'animal',
  'dragon-pong',
  'seat-wind',
  'pongpong-hu',
  'gang-payout',
  'men-qing',
  // now and then
  'flower-pair',
  'animal-pair',
  'full-colour', // 1 in 32 (Seedly)
  'half-terminals',
  'seven-pairs',
  'three-lesser-scholars',
  'four-lesser-blessings',
  // rare
  'robbing-the-gang', // 1 in 320
  'terminals',
  'three-great-scholars',
  'hidden-treasure',
  'all-honours',
  'thirteen-wonders', // 1 in 2,464
  'eighteen-arhats',
  'eight-flowers',
  'four-great-blessings', // 1 in 57,856
];

/** Every way to win, in the order the Guide lists them */
export const WAYS_TO_WIN: readonly GuideEntry[] = COMMON_FIRST.map((id) => requireGuideEntry(id));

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
