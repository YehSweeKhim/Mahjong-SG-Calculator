// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TABLE_SETTINGS,
  evaluateHand,
  type BonusTileId,
  tilesFromCode,
  type TileId,
  GUIDE_ENTRIES,
  guideEntry,
  requireGuideEntry,
  WAYS_TO_WIN,
  type GuideEntry,
} from '@/rules';

/** Score a Guide example the way the calculator would, with the default table */
function scoreExample({ example }: GuideEntry) {
  const groups = tilesFromCode(example?.tiles ?? '');
  const tiles = groups.flat();
  return evaluateHand(
    {
      tiles,
      winningTile: example?.winningTile ?? (tiles.at(-1) as TileId | undefined),
      winMethod: example?.winMethod ?? 'discard',
      seatWind: example?.seatWind ?? 'west',
      roundWind: example?.roundWind ?? 'east',
      bonus: { tiles: example?.bonus ?? [], robbedFlower: example?.robbedFlower },
      declared: example?.declared ?? [],
      robbedGang: example?.robbedGang,
    },
    // A table that plays Seven Pairs, so that its example has something to score
    { ...DEFAULT_TABLE_SETTINGS, houseRules: { ...DEFAULT_TABLE_SETTINGS.houseRules, sevenPairs: true } },
  );
}

describe('the Guide catalog', () => {
  // A player who knows a term by its characters should find them wherever it is used
  const TERMS: [RegExp, string][] = [
    [/\bChis?\b/, '吃'],
    [/\bPongs?\b/, '碰'],
    [/\bGangs?\b/, '杠'],
    [/\bPing Hu\b/, '平胡'],
    [/\bPongpong Hu\b/, '对对胡'],
    [/\bZi Mo\b/, '自摸'],
    [/\bMen Qing\b/, '门清'],
  ];

  it.each(GUIDE_ENTRIES.map((e) => [e.ruleId, e] as const))('%s: gives the Chinese for every pinyin term it uses', (_, e) => {
    const ways = [...(e.steps ?? []), ...(e.ways ?? [])].flatMap((w) => [w.title, w.text]);
    const text = [e.name, e.localTerm, e.summary, e.note, e.mustKnow, e.howToGet, e.watchOut, ...(e.tips ?? []), ...ways].join(' ');

    expect(TERMS.filter(([term, chinese]) => term.test(text) && !text.includes(chinese)).map(([, chinese]) => chinese)).toEqual([]);
  });

  it('has one entry per rule id, in the four categories', () => {
    const ids = GUIDE_ENTRIES.map((e) => e.ruleId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(GUIDE_ENTRIES.every((e) => ['winning', 'bonus', 'instant', 'howToPlay'].includes(e.category))).toBe(true);
    expect(guideEntry('ping-hu')?.name).toBe('Ping Hu');
    expect(guideEntry('no-such-rule')).toBeUndefined();
  });

  it('lists the ways to win easiest and most common first, rare limit hands last', () => {
    const ids = WAYS_TO_WIN.map((e) => e.ruleId);
    // every way to win, once
    expect([...ids].sort()).toEqual(
      GUIDE_ENTRIES.filter((e) => e.category === 'winning' || e.category === 'bonus' || e.category === 'instant')
        .map((e) => e.ruleId)
        .sort(),
    );
    // the most common wins first: Ping Hu, then Pongpong Hu (Seedly: Ping Hu and Half Colour are the most common)
    expect(ids.slice(0, 2)).toEqual(['ping-hu', 'pongpong-hu']);
    const before = (a: string, b: string) => expect(ids.indexOf(a), `${a} before ${b}`).toBeLessThan(ids.indexOf(b));
    before('pongpong-hu', 'half-colour'); // the owner's experience of play: no source ranks the two
    before('half-colour', 'full-colour'); // 1 in 32 for a Pure Suit (Seedly)
    before('full-colour', 'robbing-the-gang'); // 1 in 320
    before('robbing-the-gang', 'thirteen-wonders'); // 1 in 2,464
    before('pongpong-hu', 'three-great-scholars');
    before('seven-pairs', 'thirteen-wonders');
    // within a group, the more common first
    before('three-lesser-scholars', 'three-great-scholars');
    before('four-lesser-blessings', 'four-great-blessings'); // 1 in 57,856 (Seedly)
    before('gang-payout', 'eighteen-arhats');
  });

  it('keeps similar cards next to each other, so they are easy to compare', () => {
    const ids = WAYS_TO_WIN.map((e) => e.ruleId);
    const together = (...group: string[]) => {
      const at = group.map((id) => ids.indexOf(id)).sort((a, b) => a - b);
      expect(at.at(-1)! - at[0]!, `${group.join(', ')} are side by side`).toBe(group.length - 1);
    };
    together('ping-hu', 'pongpong-hu', 'hidden-treasure');
    together('half-colour', 'full-colour');
    together('zi-mo', 'men-qing');
    together('seat-flower', 'flower-pair', 'eight-flowers');
    together('animal', 'animal-pair');
    together('gang-payout', 'robbing-the-gang', 'eighteen-arhats'); // a Gang is far more common than robbing one
    together('dragon-pong', 'seat-wind'); // the two plain 1-tai Pongs
    together('three-lesser-scholars', 'three-great-scholars'); // the dragon hands
    together('four-lesser-blessings', 'four-great-blessings'); // the wind hands
    together('four-great-blessings', 'all-honours'); // the hand made of both comes last
    expect(ids.indexOf('seat-wind') + 1, 'the dragon hands follow the plain Pongs').toBe(ids.indexOf('three-lesser-scholars'));
    // the rare ones last: Seven Pairs, the 1's and 9's hands, then Thirteen Wonders, which is made of them
    together('seven-pairs', 'half-terminals', 'terminals', 'thirteen-wonders');
    expect(ids.at(-1)).toBe('thirteen-wonders');
  });

  it('puts what is related into one card, which still answers to the ids the scoring gives its tai lines', () => {
    const canonical = (id: string) => guideEntry(id)?.ruleId;

    expect(canonical('smelly-ping-hu')).toBe('ping-hu');
    expect(canonical('round-wind')).toBe('seat-wind');
    expect(canonical('robbed-flower')).toBe('eight-flowers');
    expect(canonical('all-animals')).toBe('animal');
    expect(canonical('flower-set')).toBe('seat-flower');
    // and every card keeps the names of what it took in, so a search for either finds it
    expect(guideEntry('ping-hu')?.alsoCalled).toEqual(expect.arrayContaining(['Smelly Ping Hu']));
    expect(guideEntry('seat-wind')?.alsoCalled).toEqual(expect.arrayContaining(['Seat Wind', 'Round Wind']));
    expect(guideEntry('seat-flower')?.alsoCalled).toEqual(expect.arrayContaining(['Your Flower', 'Four Flowers of One Colour']));
    expect(WAYS_TO_WIN).toHaveLength(26);
  });

  it('never lets two cards claim the same id', () => {
    const claimed = GUIDE_ENTRIES.flatMap((e) => [e.ruleId, ...(e.alsoIds ?? [])]);

    expect(new Set(claimed).size).toBe(claimed.length);
  });

  it('points every See also at a different card that exists', () => {
    for (const e of GUIDE_ENTRIES) {
      for (const { id } of e.related ?? []) {
        expect(guideEntry(id), `${e.ruleId} → ${id}`).toBeDefined();
        expect(guideEntry(id)?.ruleId, `${e.ruleId} points at itself`).not.toBe(e.ruleId);
      }
    }
  });

  it('says why every See also is worth a look, in a line of its own', () => {
    for (const e of GUIDE_ENTRIES) {
      for (const { id, why } of e.related ?? []) {
        expect(why, `${e.ruleId} → ${id}`).toMatch(/^[A-Z].*[.)]$/);
        expect(why.length, `${e.ruleId} → ${id}`).toBeLessThanOrEqual(90);
      }
    }
  });

  it('marks bold only in pairs, so no ** is left to show on screen', () => {
    for (const e of GUIDE_ENTRIES) {
      const texts = [
        e.summary,
        e.mustKnow,
        e.howToGet,
        e.watchOut,
        e.note,
        ...(e.tips ?? []),
        ...(e.steps ?? []).map((x) => x.text),
        ...(e.ways ?? []).map((x) => x.text),
      ];
      for (const text of texts.filter((t): t is string => Boolean(t))) {
        expect(text.replace(/\*\*[^*]+\*\*/g, ''), `${e.ruleId}: ${text}`).not.toContain('**');
      }
    }
  });

  it('says in the steps which way tiles come off the wall, not only in the summary', () => {
    const steps = guideEntry('drawing-tiles')!
      .steps!.map((x) => x.text)
      .join(' ');

    expect(steps).toMatch(/\*\*clockwise\*\*/);
    expect(steps).toMatch(/\*\*anticlockwise\*\*/);
  });

  it('links each family of hands to all of its own members', () => {
    const families = [
      ['dragon-pong', 'three-lesser-scholars', 'three-great-scholars'],
      ['half-colour', 'full-colour'],
      ['zi-mo', 'men-qing'],
      ['seat-wind', 'four-lesser-blessings', 'four-great-blessings'],
    ];
    for (const family of families) {
      for (const id of family) {
        const links = (guideEntry(id)?.related ?? []).map((r) => guideEntry(r.id)?.ruleId);
        for (const other of family.filter((f) => f !== id)) expect(links, `${id} links to ${other}`).toContain(other);
      }
    }
  });

  it('gives every entry a badge, a summary and a Watch out tip', () => {
    for (const e of GUIDE_ENTRIES) {
      expect(e.badge, e.ruleId).toMatch(/\S/);
      expect(e.summary, e.ruleId).toMatch(/\S/);
      expect(e.watchOut, e.ruleId).toMatch(/\S/);
    }
  });

  it('calls what pays you at once “instant”, not a way to win', () => {
    expect(GUIDE_ENTRIES.filter((e) => e.category === 'instant').map((e) => e.badge)).toEqual([
      'instant payout',
      'instant payout',
      'instant payout',
    ]);
  });

  it('says why Seven Pairs can’t take a discard: it has no sets to claim one for', () => {
    expect(guideEntry('seven-pairs')?.mustKnow).toMatch(/no sets, so you can’t take any discard for a Chi 吃, Pong 碰 or Gang 杠/);
  });

  it('puts both flower pairs on one card: yours is paid by everyone, another seat’s by that player alone', () => {
    const { summary } = guideEntry('flower-pair')!;

    expect(summary).toMatch(/your seat’s number, everyone pays you/);
    expect(summary).toMatch(/another seat’s number, only that player pays you/);
    expect(guideEntry('flower-pair-other')).toBeUndefined();
  });

  it("says Half 1's & 9's and 1's & 9's are worth 2 and 4 tai in all, with no Pongpong Hu on top", () => {
    expect(guideEntry('half-terminals')?.watchOut).toMatch(/2 tai in total.*Pongpong Hu 对对胡 doesn’t add on top/);
    expect(guideEntry('terminals')?.watchOut).toMatch(/4 tai in total.*Pongpong Hu 对对胡 doesn’t add on top/);
  });

  it('says Hidden Treasure, Thirteen Wonders and Eight Flowers by how they are drawn and paid', () => {
    expect(guideEntry('hidden-treasure')?.mustKnow).toMatch(/draw the winning tile yourself/);
    expect(guideEntry('thirteen-wonders')?.watchOut).toMatch(/paid like a self-draw, even if you won on a discard/);
    expect(guideEntry('eight-flowers')?.watchOut).toMatch(/paid like a self-draw/);
  });

  it('shows a short Good to know on only the How to play cards it adds something to', () => {
    const withNote = GUIDE_ENTRIES.filter((e) => e.note);

    expect(withNote.map((e) => e.ruleId)).toEqual(['the-tiles', 'seats-and-turns', 'chicken-hand', 'max-tai']);
    for (const e of withNote) expect(e.note!.length, e.ruleId).toBeLessThanOrEqual(125);
    // a note adds to its card: never what the card already says
    for (const e of withNote) expect(e.summary.includes(e.note!), e.ruleId).toBe(false);
  });

  it('explains the stakes: two amounts, and that 30¢ / 60¢ rises more gently', () => {
    const { summary } = guideEntry('table-stakes')!;

    expect(summary).toMatch(/\$1 \/ \$2 or 30¢ \/ 60¢/);
    expect(summary).toMatch(/each player who didn’t throw the winning tile pays you for a 1-tai win/);
    expect(summary).toMatch(/30¢ \/ 60¢ table rises a little more gently/);
  });

  it('says all four animals are paid as the two pairs, once each', () => {
    expect(guideEntry('all-animals')?.summary).toMatch(/All four together are 1 more tai: 5 tai in all/);
  });

  it('lists the things that pay you at once, apart from the ways to win', () => {
    const ids = GUIDE_ENTRIES.filter((e) => e.category === 'instant').map((e) => e.ruleId);

    expect(ids).toEqual(['gang-payout', 'animal-pair', 'flower-pair']);
    // paid whether or not you win, so no tai of their own
    expect(ids.map((id) => guideEntry(id)?.tai)).toEqual([undefined, undefined, undefined]);
  });

  it('has an entry for every tai line the scoring code can produce', () => {
    // Every `ruleId: '...'` in the code that scores a hand must be explained in the Guide
    const sources = import.meta.glob(['./bonus.ts', './hand/*.ts', '!./hand/*.test.ts'], {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    const emitted = new Set(
      Object.values(sources).flatMap((source) => [...String(source).matchAll(/ruleId: '([a-z-]+)'/g)].map((m) => m[1] as string)),
    );

    expect(emitted.size).toBeGreaterThan(20);
    expect([...emitted].filter((id) => !guideEntry(id))).toEqual([]);
  });

  // What a hand can't be built without: these come with the rule, so its example scores them too
  const COMES_WITH: Record<string, string[]> = {
    'four-lesser-blessings': ['half-colour'],
    'four-great-blessings': ['half-colour'],
    'men-qing': ['zi-mo'],
    animal: ['all-animals'],
    // every tile is drawn yourself
    'seven-pairs': ['zi-mo', 'men-qing'],
  };

  it.each(GUIDE_ENTRIES.filter((e) => e.example).map((e) => [e.ruleId, e] as const))(
    '%s: the example loads that hand and nothing else on top',
    (_, entry) => {
      const result = scoreExample(entry);
      if (result.status !== 'win') throw new Error('not a win');
      const allowed = [entry.ruleId, ...(COMES_WITH[entry.ruleId] ?? [])];

      expect(result.taiLines.map((l) => l.ruleId).filter((id) => !allowed.includes(id))).toEqual([]);
    },
  );

  describe('every example is a hand that scores as its entry says', () => {
    const winning = GUIDE_ENTRIES.filter((e) => e.example);

    it('has examples for the hands', () => {
      expect(winning.length).toBeGreaterThan(18);
      expect(GUIDE_ENTRIES.filter((e) => e.category === 'winning').every((e) => e.example)).toBe(true);
    });

    it.each(winning.map((e) => [e.ruleId, e] as const))('%s', (_, entry) => {
      const result = scoreExample(entry);

      expect(result.status, `${entry.name}: ${result.status === 'notAWin' ? result.message : ''}`).toBe('win');
      if (result.status !== 'win') return;
      const line = result.taiLines.find((l) => l.ruleId === entry.ruleId);
      expect(line, `${entry.name} is among ${result.taiLines.map((l) => l.ruleId).join(', ')}`).toBeDefined();
      // A fixed value must match what the scoring pays; the rest is worth the table limit or depends on the table
      if (entry.tai !== undefined) expect(line?.tai).toBe(entry.tai);
      // The Guide calls it what the tai line calls it (a line may add which tile: "Dragon Pong (中)"). An animal line is named after the animal
      const names = [entry.name, ...(entry.alsoCalled ?? [])];
      if (entry.ruleId !== 'animal')
        expect(
          names.some((n) => line?.name.startsWith(n)),
          `${line?.name} should start with one of ${names}`,
        ).toBe(true);
    });
  });

  it('tags as house rules only the two that published Singapore rules call optional, each with a switch in Table settings', () => {
    const houseRules = GUIDE_ENTRIES.filter((e) => e.houseRule).map((e) => e.ruleId);
    expect(houseRules.sort()).toEqual(['men-qing', 'seven-pairs']);
  });

  // These come down to what you draw, so there is nothing to advise
  const LUCK = ['eight-flowers', 'seat-flower', 'animal', 'animal-pair', 'flower-pair'];

  it('says how to go about every way to win that isn’t down to luck', () => {
    expect(WAYS_TO_WIN.filter((e) => !LUCK.includes(e.ruleId) && !e.howToGet).map((e) => e.ruleId)).toEqual([]);
  });

  // What the scoring pays for an all-chi Full Colour, with and without a flower: the card has to say both
  it('says Full Colour only brings the whole of Ping Hu without flowers or animals', () => {
    const entry = guideEntry('full-colour')!;
    const tai = (bonus: BonusTileId[]) => {
      // won on the 4 of a 2-3-4, a two-sided wait, which Ping Hu needs off a discard
      const result = scoreExample({ ...entry, example: { ...entry.example, bonus, winningTile: 'char-4' } });
      return result.status === 'win' ? result.uncappedTai : 0;
    };

    expect([tai([]), tai(['flower-red-1'])]).toEqual([8, 5]);
    expect(entry.watchOut).toMatch(/no flowers or animals.*8 tai/);
    expect(entry.watchOut).toMatch(/you hold a flower or animal.*5 tai/);
  });

  it('shows Smelly Ping Hu as the same hand with a flower, scoring what it says', () => {
    const entry = guideEntry('ping-hu')!;
    const tai = (example: GuideEntry['example']) => {
      const result = scoreExample({ ...entry, example });
      return result.status === 'win' ? result.uncappedTai : 0;
    };

    expect(entry.contrasts).toHaveLength(1);
    const { example, contrast } = { example: entry.example!, contrast: entry.contrasts![0]! };
    // nothing but the flower differs, and it is not the seat's own, which would add a tai of its own
    expect(contrast.example.tiles).toBe(example.tiles);
    expect(contrast.example.bonus).toHaveLength(1);
    expect(tai(example)).toBe(4);
    expect(tai(contrast.example)).toBe(contrast.tai);
    expect(contrast.tai).toBe(1);
    expect(contrast.label).toMatch(/Smelly Ping Hu 臭平胡: 1 tai/);
  });

  // A card that shows its hand changed must say what the changed hand is worth, and the scoring has to agree
  it.each(GUIDE_ENTRIES.filter((e) => e.contrasts).map((e) => [e.ruleId, e] as const))(
    '%s: every changed hand scores the tai it is labelled with',
    (_, entry) => {
      for (const contrast of entry.contrasts!) {
        const result = scoreExample({ ...entry, example: contrast.example });
        expect(result.status, contrast.label).toBe('win');
        expect(result.status === 'win' ? result.uncappedTai : 0, contrast.label).toBe(contrast.tai);
        expect(contrast.label, 'says its tai').toContain(`${contrast.tai} tai`);
      }
    },
  );

  it('has changed hands only where they help: Ping Hu, Full Colour and Half Colour', () => {
    expect(
      GUIDE_ENTRIES.filter((e) => e.contrasts)
        .map((e) => e.ruleId)
        .sort(),
    ).toEqual(['full-colour', 'half-colour', 'ping-hu']);
  });

  describe('one word for one thing', () => {
    const wordsOf = (e: GuideEntry) =>
      [
        e.name,
        e.localTerm,
        e.badge,
        e.summary,
        e.mustKnow,
        e.howToGet,
        e.watchOut,
        e.note,
        ...(e.tips ?? []),
        ...(e.steps ?? []).flatMap((s) => [s.title, s.text]),
        ...(e.ways ?? []).flatMap((s) => [s.title, s.text]),
      ]
        .filter((text): text is string => Boolean(text))
        .join('\n');

    // What Table settings and the receipt call a thing is what the Guide calls it, so a player meets one word for it
    const BANNED: [RegExp, string][] = [
      [/table[’']?s? limit/i, 'tai limit (as Table settings says)'],
      [/\bthrower\b/i, 'shooter (as the receipt says)'],
      [/\byour (?:own )?wind\b/i, 'your seat’s wind'],
      [/\bthe round wind\b/i, 'the round’s wind'],
      [/\b\d+(?:st|nd|rd|th)\b/, 'fourth, eighth: ordinals under ten in words'],
    ];
    it.each(BANNED)('has no %s: say %s', (banned, instead) => {
      expect(
        GUIDE_ENTRIES.filter((e) => banned.test(wordsOf(e))).map((e) => e.ruleId),
        `use ${instead}`,
      ).toEqual([]);
    });

    it('puts the character beside Chi, Pong and Gang every time, except on a card about that very term', () => {
      const plain = GUIDE_ENTRIES.flatMap((e) =>
        (['Chi', 'Pong', 'Gang'] as const)
          // a card about a Gang has Gang in its name, and says so in its title
          .filter((term) => !new RegExp(`\\b${term}`).test(e.name))
          .flatMap((term) =>
            // a name in quotation marks is a button’s own label, said as it is on screen
            [
              ...wordsOf(e)
                .replace(/“[^”]*”/g, '')
                .matchAll(new RegExp(`\\b${term}s?\\b(?! ?暗?[吃碰杠])`, 'g')),
            ].map((m) => `${e.ruleId}: ${m[0]}`),
          ),
      );

      expect(plain).toEqual([]);
    });

    it('puts the characters beside Ping Hu, Smelly Ping Hu, Pongpong Hu, Zi Mo, Men Qing and An Yao every time a card’s text says them', () => {
      // The name and the local term sit side by side in the card's title, so only the text is held to this
      const textOf = (e: GuideEntry) =>
        [
          e.summary,
          e.mustKnow,
          e.howToGet,
          e.watchOut,
          e.note,
          ...(e.tips ?? []),
          ...(e.steps ?? []).map((s) => s.text),
          ...(e.ways ?? []).map((s) => s.text),
          ...(e.related ?? []).map((link) => link.why),
          ...(e.contrasts ?? []).map((c) => c.label),
        ]
          .filter((text): text is string => Boolean(text))
          .join('\n')
          .replace(/“[^”]*”/g, '');
      const TERMS: [RegExp, string][] = [
        [/Smelly Ping Hu(?! ?臭平胡)/g, 'Smelly Ping Hu 臭平胡'],
        [/(?<!Smelly )Ping Hu(?! ?平胡)/g, 'Ping Hu 平胡'],
        [/Pongpong Hu(?! ?对对胡)/g, 'Pongpong Hu 对对胡'],
        [/Zi Mo(?! ?自摸)/g, 'Zi Mo 自摸'],
        [/Men Qing(?! ?门清)/g, 'Men Qing 门清'],
        [/An Yao(?! ?暗咬)/g, 'An Yao 暗咬'],
      ];
      const missing = GUIDE_ENTRIES.flatMap((e) =>
        TERMS.flatMap(([pattern, written]) => [...textOf(e).matchAll(pattern)].map(() => `${e.ruleId}: write ${written}`)),
      );

      expect(missing).toEqual([]);
    });

    it('gives the flower and animal pair payouts their Singapore name, the bite 咬到, and not the Chi character', () => {
      expect(guideEntry('animal-pair')?.localTerm).toBe('咬到');
      expect(guideEntry('flower-pair')?.localTerm).toBe('咬到');
      expect(guideEntry('instant-payouts')?.localTerm).toBeUndefined();
      expect(GUIDE_ENTRIES.filter((e) => e.localTerm === '吃').map((e) => e.ruleId)).toEqual([]);
    });

    it('keeps Chinese out of a card’s name: it shows beside the name', () => {
      expect(WAYS_TO_WIN.filter((e) => /[一-鿿]/.test(e.name)).map((e) => e.ruleId)).toEqual([]);
      expect(guideEntry('gang-payout')).toMatchObject({ name: 'Gang', localTerm: '杠' });
    });
  });

  it('says Thirteen Wonders can’t take a discard along the way', () => {
    // on the closed card, as it decides whether you can win with it at all
    expect(guideEntry('thirteen-wonders')?.mustKnow).toMatch(/can’t take any discard except your winning tile/);
  });

  it("makes Ping Hu's two-sided wait on a discard something to know up front, as the standard rule it is", () => {
    const entry = guideEntry('ping-hu');
    expect(entry?.mustKnow).toMatch(/two sides/i);
    expect(entry?.houseRule).toBeFalsy();
  });
});

describe('requireGuideEntry', () => {
  it('gives the entry, as guideEntry does, including for a name a merged card also answers to', () => {
    expect(requireGuideEntry('ping-hu')).toBe(guideEntry('ping-hu'));
    expect(requireGuideEntry('ping-hu').ruleId).toBe('ping-hu');
  });

  it('says which rule is missing, instead of leaving undefined to crash somewhere else', () => {
    expect(() => requireGuideEntry('no-such-rule')).toThrow(/no-such-rule/);
  });
});
