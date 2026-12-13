import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '@/App';
import { withoutBold } from '@/components/WithChinese';
import { GuidePage } from './GuidePage';
import { DEFAULT_HOUSE_RULES, GUIDE_ENTRIES, guideEntry } from '@/rules';
import { createMemoryStorage } from '@/test/memoryStorage';
import { addTiles, type User } from '@/test/test-utils';

const open = () => render(<App storage={createMemoryStorage()} />);
const openGuide = async (user: User) => user.click(screen.getByRole('button', { name: 'Guide' }));
const filter = (user: User, name: string) => user.click(screen.getByRole('tab', { name }));
/** A row's button, found by its hand name (the badge and the local term are in it too) */
const row = (name: RegExp) => screen.getByRole('button', { name });
const rows = () =>
  screen.getAllByRole('button').filter((b) => b.hasAttribute('aria-expanded') && b.getAttribute('data-slot') === 'accordion-trigger');

/** Finds a label by all its words: its Chinese sits in its own span, so no single text node holds them */
const wholeText = (label: string) => (_: string, element: Element | null) =>
  element?.tagName === 'SPAN' &&
  // the label itself, not a wrapper around it, which has no words of its own
  [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE) &&
  element.textContent?.replace(/\s+/g, ' ') === label.replace(/\s+/g, ' ');

describe('The Guide', () => {
  /** The entries that are rows in Ways to win; the rest are read as text in How to play */
  const ways = GUIDE_ENTRIES.filter((e) => e.category === 'winning' || e.category === 'bonus' || e.category === 'instant');
  const howToPlay = () => screen.getByRole('region', { name: 'How to play' });
  const section = (user: User, name: string) =>
    user.click(within(screen.getByRole('tablist', { name: 'Guide' })).getByRole('tab', { name }));
  const tabNames = (list: string) =>
    within(screen.getByRole('tablist', { name: list }))
      .getAllByRole('tab')
      .map((t) => t.textContent);

  it('opens from the nav on Ways to win with its three filters, and How to play a tab away', async () => {
    const user = userEvent.setup();
    open();

    await openGuide(user);

    expect(screen.getByRole('heading', { level: 1, name: 'Guide' })).toBeInTheDocument();
    expect(tabNames('Guide')).toEqual(['Ways to win', 'How to play']);
    expect(screen.getByRole('tab', { name: 'Ways to win' })).toHaveAttribute('aria-selected', 'true');
    expect(tabNames('Show')).toEqual(['All', 'Winning hands', 'Bonus tai', 'Paid instantly']);
    expect(screen.getByText('Tap a card to see more.')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'How to play' })).not.toBeInTheDocument();
  });

  it('has a link in the intro straight to How to play', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await user.click(screen.getByRole('button', { name: 'How to play' }));

    expect(howToPlay()).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'How to play' })).toHaveAttribute('aria-selected', 'true');
  });

  it.each([
    ['Flowers', ['East 東 the 1s', 'West 西 the 3s', 'All four red', 'or all four blue'], 16],
    ['Animals', ['Cat 猫', 'Centipede 蜈蚣'], 4],
    ['Dragon Pong', ['Red 中', 'or green 發', 'or white 白'], 9],
  ])('the %s card shows just the tiles it is about, named, not a whole hand', async (name, labels, tiles) => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    const card = screen
      .getByRole('button', { name: new RegExp(`tai\\s*${name}(?! of)`) })
      .closest('[data-slot="accordion-item"]') as HTMLElement;

    for (const label of labels) expect(within(card).getByText(wholeText(label))).toBeVisible();
    expect(card.querySelectorAll('img')).toHaveLength(tiles);
  });

  it.each([
    ['ping-hu', ['Two different tiles can win it', 'Only one tile can win it']],
    ['seven-pairs', ['Two different pairs', 'Four of one tile isn’t two pairs']],
    ['hidden-treasure', ['You draw the winning tile yourself', 'The winning tile is thrown, even for your pair']],
  ])('pictures the %s warning: what counts beside what does not', async (_, captions) => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    for (const caption of captions) {
      expect(screen.getByText(caption)).toBeVisible();
      // inside the Important block, with the words they illustrate
      expect(screen.getByText(caption).closest('figure')!.parentElement!.parentElement).toHaveTextContent('Important:');
      expect(screen.getByText(caption).closest('figcaption')).toHaveTextContent(/^[✓✕](Counts|Doesn’t count): /);
    }
  });

  it.each(['Open Table settings', 'Set your tai limit', 'Set your stakes', 'Set who pays'])(
    'How to play: “%s” goes to Table settings',
    async (button) => {
      const user = userEvent.setup();
      open();
      await openGuide(user);
      await section(user, 'How to play');

      await user.click(within(howToPlay()).getByRole('button', { name: button }));

      expect(screen.getByRole('heading', { level: 1, name: 'Table settings' })).toBeInTheDocument();
    },
  );

  it.each([
    ['Set your stakes', 'stakes'],
    ['Set your tai limit', 'taiLimit'],
    ['Set who pays', 'shooterPay'],
  ])('How to play: “%s” opens Table settings and marks that one setting', async (button, setting) => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    await section(user, 'How to play');

    await user.click(within(howToPlay()).getByRole('button', { name: button }));

    expect(document.querySelector(`[data-setting="${setting}"]`)).toHaveAttribute('data-marked', 'true');
  });

  it('Table settings opened from the nav afterwards no longer glides to, or marks, the setting a Guide button asked for', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    await section(user, 'How to play');
    await user.click(within(howToPlay()).getByRole('button', { name: 'Set your stakes' }));
    expect(document.querySelector('[data-setting="stakes"]')).toHaveAttribute('data-marked', 'true');

    await openGuide(user);
    await user.click(screen.getByRole('button', { name: /^Stakes/ }));

    expect(screen.getByRole('heading', { level: 1, name: 'Table settings' })).toBeInTheDocument();
    expect(document.querySelector('[data-marked]')).toBeNull();
  });

  it('How to play: instant payouts can be tried in Quick tai', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    await section(user, 'How to play');

    await user.click(within(howToPlay()).getByRole('button', { name: 'Try it in Quick tai' }));

    expect(screen.getByRole('tab', { name: 'Quick tai' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('region', { name: 'Instant payouts' })).toBeInTheDocument();
  });

  it('How to play: the steps of Drawing your tiles follow the picture beside them', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    await section(user, 'How to play');
    // the list of steps, not the title beside the picture, which has the same words
    const list = () => howToPlay().querySelector('[data-rule-id="drawing-tiles"] ol') as HTMLElement;
    const step = (title: string) => within(list()).getByText(title).closest('li') as HTMLElement;
    expect(step('Roll the dice')).toHaveAttribute('aria-current', 'step');

    await user.click(within(howToPlay()).getByRole('button', { name: 'Next step' }));

    expect(step('Pick a player')).toHaveAttribute('aria-current', 'step');
    expect(step('Roll the dice')).not.toHaveAttribute('aria-current');
  });

  it('warns on the closed card when your table has that house rule off, and not once it is on', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const card = (name: RegExp) => row(name).closest('[data-slot="accordion-item"]') as HTMLElement;
    const warning = (name: RegExp) => within(card(name)).queryByRole('note');

    // by default Seven Pairs is off and Men Qing on
    expect(warning(/Seven Pairs/)).toHaveTextContent('Off at your table. Seven Pairs won’t score until you turn it on in Table settings.');
    expect(warning(/Men Qing/)).not.toBeInTheDocument();
    expect(warning(/^4 tai\s*Ping Hu\s*平胡/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Stakes/ }));
    await user.click(screen.getByRole('switch', { name: /Seven Pairs/ }));
    await openGuide(user);

    expect(warning(/Seven Pairs/)).not.toBeInTheDocument();
  });

  it('draws every tile the same size, in both tabs', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const sizes = () => new Set([...document.querySelectorAll('main .tile')].map((t) => t.parentElement!.className));
    const ways = sizes();

    await section(user, 'How to play');

    expect(ways.size).toBe(1);
    expect(sizes()).toEqual(ways);
  });

  it('draws no tiles for the bonuses that are about how you win, not which tiles you hold', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    for (const name of [/Zi Mo\s*自摸/, /Men Qing\s*门清/]) {
      expect((row(name).closest('[data-slot="accordion-item"]') as HTMLElement).querySelectorAll('img')).toHaveLength(0);
    }
  });

  it('shows tiles for the goal, the instant payouts and Gangs', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    const text = howToPlay();
    for (const label of ['Pair 对', 'Cat 猫 and rat 鼠', 'All four red flowers (or all four blue)', 'Concealed Gang 暗杠'])
      expect(within(text).getByText(wholeText(label))).toBeVisible();
    expect(text.querySelectorAll('.tile-back')).toHaveLength(2);
    expect(text.querySelectorAll('img').length).toBeGreaterThan(20);
  });

  it('How to play: draws who sits where, and which way the turns go', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    const table = within(howToPlay()).getByRole('img', { name: /table/i });
    expect(table).toHaveAccessibleName(
      'The table from above: East, the dealer, with South on their right, West opposite and North on their left. East and West build walls 19 tiles long, South and North 18. Turns go anticlockwise.',
    );
    for (const seat of ['East', 'South', 'West', 'North']) expect(within(table).getByText(seat)).toBeInTheDocument();
  });

  it.each([
    ['what tiles there are', /There are 148 tiles/],
    ['who sits where', /highest roll is East, the dealer/],
    [
      'how long to build the wall',
      /stacking the tiles two high.*East and West build 19 stacks each, and South and North build 18 stacks each/,
    ],
    ['which wall to draw from', /East rolls three dice/],
    [
      'how to draw your tiles',
      /Do this three times, so everyone has 12.*Each player takes one more tile, in the same order, so everyone has 13/,
    ],
    ['who starts', /East takes one more tile \(14 in total\), then throws one tile away to start/],
    ['which player’s wall the dice pick', /Count that many players anticlockwise round the table, with East as 1/],
    ['where in that wall to start', /counts the same number of stacks.*starting from the right end of it/],
    ['who takes tiles first', /East first, then South, West and North, which is anticlockwise round the table/],
    ['which way tiles come off the wall', /Tiles are taken clockwise: along that wall, then on to the next wall/],
    ['that the last tiles aren’t played', /If nobody has won when only about 15 tiles are left in the wall, the hand also ends/],
    ['that a Gang earns an extra tile', /After making a Gang, take an extra tile from the other end of the wall/],
    [
      'that anyone’s discard can win it for you',
      /To winTake a discard from any player if it completes your winning hand, even if it only finishes your pair/,
    ],
    ['who gets a tile two players want', /winning comes first, then Pong 碰 or Gang 杠, then Chi 吃/],
    [
      'that starting flowers are replaced too',
      /Do the same for any flower or animal in your starting tiles: put it face up and take a replacement before play starts/,
    ],
    ['who pays for a discard', /everyone pays you and the shooter pays more, or only the shooter pays/],
    ['a tip for arranging your tiles', /Rearrange the tiles in your hand as you play/],
    ['that nothing changes when East wins', /If East wins: East deals again, and nothing changes/],
    ['where the deal goes when East doesn’t win', /If someone else wins: the player on East’s right becomes the new East/],
    ['when the round wind changes', /After all four players have been the dealer, the round’s wind moves on to the next wind/],
    ['that you can draw from the wall', /Draw from the wall/],
    ['whose discard makes a Chi', /Chi 吃Take the discard of the player on your left only/],
    ['whose discard makes a Pong or Gang', /Pong 碰 or Gang 杠Take a discard from any player/],
    ['what to do with a flower or animal', /put it face up in front of you, then take a replacement tile from the other end of the wall/],
    [
      'that a shown Pong can’t be made a Gang with a discard',
      /only with the fourth tile when you draw it yourself, not with someone’s discard/,
    ],
  ])('How to play: says %s', async (_, words) => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    expect(howToPlay()).toHaveTextContent(words);
  });

  it.each([
    ['the tile you take for a Chi', 'You hold 3 and 4 Bamboo, and take a thrown 5 Bamboo'],
    ['the tile that finishes your pair', 'You hold one East wind, and take a thrown East wind to win'],
    ['the tile you take for a Pong', 'You hold two 8 Circles, and take a thrown 8 Circles'],
  ])('How to play: pictures %s', async (_, picture) => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    expect(within(howToPlay()).getByRole('img', { name: picture })).toBeInTheDocument();
  });

  const line = (ruleId: string) => document.querySelector(`[data-rule-id="${ruleId}"]`) as HTMLElement;

  it('How to play: gives every pointer, "Your goal" included, the same title, set apart from its text', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    const titles = [...howToPlay().querySelectorAll('[data-pointer-title]')];
    const pointers = GUIDE_ENTRIES.filter((e) => e.category === 'howToPlay' && !e.callout);
    // one for each pointer, and the goal
    expect(titles).toHaveLength(pointers.length + 1);
    expect(titles[0]).toHaveTextContent('Your goal');
    // a larger display title, and the text beneath it in the quieter colour
    for (const title of titles) expect(title.className).toMatch(/font-display.*text-title/);
    for (const e of pointers) {
      const text = within(line(e.ruleId)).getByText(
        (_, el) => el?.hasAttribute('data-pointer-text') === true && el.closest('[data-rule-id]') === line(e.ruleId),
      );
      expect(text.className, e.ruleId).toMatch(/text-muted-foreground/);
    }
  });

  it('How to play: shows a Good to know under the few cards it adds something to, and no others', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    const notes = [...howToPlay().querySelectorAll('[data-rule-id] [data-note]')].map((n) =>
      n.closest('[data-rule-id]')!.getAttribute('data-rule-id'),
    );
    expect(notes).toEqual(['the-tiles', 'seats-and-turns', 'chicken-hand', 'max-tai']);
    expect(within(line('the-tiles')).getByText(/The 1 Bamboo is drawn as a bird/)).toBeVisible();
    expect(within(line('max-tai')).getByText(/Instant payouts are never capped/)).toBeVisible();
    // what a button or See also already covers isn't said again
    expect(howToPlay()).not.toHaveTextContent('choose which of these two your table plays');
    expect(howToPlay()).not.toHaveTextContent('is an optional +1 tai bonus for never taking a discard');
  });

  it('How to play: puts both Gang tips in one box under Gangs, apart from the rule', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    const tips = within(line('gangs')).getByRole('note');
    expect(tips).toHaveTextContent(/concealed Gang.*pays you twice as much/);
    expect(tips).toHaveTextContent(/6-6-6-6 and 7-8.*6-7-8/);
  });

  it('How to play: begins with the tip to agree the house rules', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    const first = within(howToPlay()).getAllByRole('note')[0]!;
    expect(first).toHaveTextContent(/Agree the stakes, the tai limit and any optional house rules.*so nobody argues about them later/);
    expect(first.compareDocumentPosition(within(howToPlay()).getByText('Your goal'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('opens to: how to get it and good to know, then Load in calculator, then the tips, then See also', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const pingHu = row(/^4 tai\s*Ping Hu\s*平胡/);
    await user.click(pingHu);
    const card = within(pingHu.closest('[data-slot="accordion-item"]') as HTMLElement);

    const parts = [
      card.getByText('Good to know'),
      card.getByRole('button', { name: 'Load in calculator' }),
      card.getByRole('note'),
      card.getByRole('group', { name: 'See also' }),
    ];

    for (let i = 1; i < parts.length; i++) {
      expect(
        parts[i - 1]!.compareDocumentPosition(parts[i]!) & Node.DOCUMENT_POSITION_FOLLOWING,
        `part ${i} follows part ${i - 1}`,
      ).toBeTruthy();
    }
  });

  it('keeps the tip about counting flowers inside the Ping Hu card, shown once it is open', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const pingHu = row(/^4 tai\s*Ping Hu\s*平胡/);
    const card = pingHu.closest('[data-slot="accordion-item"]') as HTMLElement;
    expect(within(card).queryByRole('note')).not.toBeInTheDocument();

    await user.click(pingHu);

    expect(within(card).getByRole('note')).toHaveTextContent(/^Tip:.*flowers and animals already face up on the table/);
  });

  it('How to play: takes the rules in the order a game goes', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    const stages = within(howToPlay()).getAllByRole('heading', { level: 2 });
    // icons, not numbers, so they aren't mistaken for the numbered steps inside
    expect(stages.map((h) => h.textContent)).toEqual(['Before you start', 'On your turn', 'Winning', 'Next hand']);
    expect([...howToPlay().querySelectorAll('[data-rule-id]')].map((el) => el.getAttribute('data-rule-id'))).toEqual([
      'agree-house-rules',
      'the-tiles',
      'seats-and-turns',
      'drawing-tiles',
      'taking-tiles',
      'drawing-bonus-tiles',
      'gangs',
      'hand-ends',
      'chicken-hand',
      'max-tai',
      'table-stakes',
      'who-pays',
      'instant-payouts',
      'next-dealer',
    ]);
  });

  it('says how to play in plain text, with nothing to tap open to read it', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    expect(howToPlay()).toHaveTextContent('4 sets and 1 pair');
    // Chinese sits in spans of its own, so compare the words as one run of text
    const read = howToPlay().textContent!.replace(/\s+/g, ' ');
    for (const e of GUIDE_ENTRIES.filter((e) => e.category === 'howToPlay'))
      expect(read).toContain(withoutBold(e.summary).replace(/\s+/g, ' '));
    expect(rows()).toHaveLength(0);
  });

  it('lists every way to win under All, and only those', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    expect(rows()).toHaveLength(ways.length);
  });

  it.each([
    ['Winning hands', 'winning'],
    ['Bonus tai', 'bonus'],
  ])('the %s filter shows only that category, and All brings the rest back', async (tab, category) => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await filter(user, tab);

    expect(rows()).toHaveLength(GUIDE_ENTRIES.filter((e) => e.category === category).length);
    await filter(user, 'All');
    expect(rows()).toHaveLength(ways.length);
  });

  it('How to play: shows the direction words in bold, and no ** on the page', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await section(user, 'How to play');

    const bold = [...howToPlay().querySelectorAll('strong')].map((b) => b.textContent);
    expect(bold).toEqual(expect.arrayContaining(['clockwise', 'anticlockwise']));
    expect(howToPlay().textContent).not.toContain('**');
  });

  it('finds a card by words that have bold in the middle of them', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await user.click(screen.getByRole('button', { name: 'Search the guide' }));
    await user.type(screen.getByRole('searchbox', { name: 'Search the guide' }), 'round the table, with East as 1');

    expect(screen.getByText('Drawing your tiles')).toBeInTheDocument();
  });

  describe('See also', () => {
    const seeAlso = (name: RegExp) => within(card(name)).getByRole('group', { name: 'See also' });
    const card = (name: RegExp) => row(name).closest('[data-slot="accordion-item"]') as HTMLElement;

    it('sits at the bottom of an opened card, with a button for each related card', async () => {
      const user = userEvent.setup();
      open();
      await openGuide(user);

      await user.click(row(/^1 tai\s*Dragon Pong/));

      const links = within(seeAlso(/^1 tai\s*Dragon Pong/)).getAllByRole('button');
      expect(links.map((b) => b.textContent)).toEqual(['Three Lesser Scholars 小三元→', 'Three Great Scholars 大三元→']);
    });

    it('says beside each button why that card is worth a look', async () => {
      const user = userEvent.setup();
      open();
      await openGuide(user);

      await user.click(row(/^1 tai\s*Dragon Pong/));

      const group = seeAlso(/^1 tai\s*Dragon Pong/);
      expect(group).toHaveTextContent('Two dragon Pongs 碰 and a pair of the third dragon: 2 tai.');
      expect(group).toHaveTextContent('A Pong 碰 of all three dragons: 5 tai.');
      // each reason sits in the same row as its own button
      for (const item of within(group).getAllByRole('listitem')) expect(within(item).getAllByRole('button')).toHaveLength(1);
    });

    it('follows a link where you are: the page is not built again, and the card you were reading stays open', async () => {
      const user = userEvent.setup();
      open();
      await openGuide(user);
      await user.click(row(/^1 tai\s*Dragon Pong/));
      const dragonPong = row(/^1 tai\s*Dragon Pong/);

      await user.click(within(seeAlso(/^1 tai\s*Dragon Pong/)).getByRole('button', { name: /Three Lesser Scholars/ }));

      // the same elements, not new ones: nothing snapped shut and nothing flashed
      expect(row(/^1 tai\s*Dragon Pong/)).toBe(dragonPong);
      expect(dragonPong).toHaveAttribute('aria-expanded', 'true');
      expect(row(/^2 tai\s*Three Lesser Scholars/)).toHaveAttribute('aria-expanded', 'true');
    });

    it('opens the card it names, marked, and marks it', async () => {
      const user = userEvent.setup();
      open();
      await openGuide(user);
      await user.click(row(/^1 tai\s*Dragon Pong/));

      await user.click(within(seeAlso(/^1 tai\s*Dragon Pong/)).getByRole('button', { name: /Three Lesser Scholars/ }));

      const lesser = card(/^2 tai\s*Three Lesser Scholars/);
      expect(row(/^2 tai\s*Three Lesser Scholars/)).toHaveAttribute('aria-expanded', 'true');
      expect(lesser).toHaveAttribute('data-highlighted', 'true');
    });

    it('takes a rule in How to play to the card that says what it pays, on the other tab', async () => {
      const user = userEvent.setup();
      open();
      await openGuide(user);
      await section(user, 'How to play');

      await user.click(within(line('gangs')).getByRole('button', { name: /Gang/ }));

      expect(screen.getByRole('tab', { name: 'Ways to win' })).toHaveAttribute('aria-selected', 'true');
      expect(row(/instant payout\s*Gang\s*杠/)).toHaveAttribute('aria-expanded', 'true');
    });

    it('takes a card in Ways to win to a rule in How to play, on the other tab', async () => {
      const user = userEvent.setup();
      open();
      await openGuide(user);
      await user.click(row(/^\+1 tai\s*Zi Mo/));

      await user.click(within(seeAlso(/^\+1 tai\s*Zi Mo/)).getByRole('button', { name: /Who pays/ }));

      expect(screen.getByRole('tab', { name: 'How to play' })).toHaveAttribute('aria-selected', 'true');
      expect(howToPlay()).toBeInTheDocument();
    });

    it('the Instant payouts line in How to play points to the three cards instead of listing them again', async () => {
      const user = userEvent.setup();
      open();
      await openGuide(user);

      await section(user, 'How to play');

      expect(howToPlay()).not.toHaveTextContent('• a Gang');
      const links = within(within(line('instant-payouts')).getByRole('group', { name: 'See also' })).getAllByRole('button');
      expect(links.map((b) => b.textContent)).toEqual(['Gang 杠→', 'Animal Pairs 咬到→', 'Flower Pairs 咬到→']);
    });
  });

  it('keeps Smelly Ping Hu inside the Ping Hu card, where a search for either name finds it', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    expect(screen.queryByRole('button', { name: /^1 tai\s*Smelly Ping Hu/ })).not.toBeInTheDocument();
    expect(row(/^4 tai\s*Ping Hu/).closest('[data-slot="accordion-item"]')).toHaveTextContent(/Smelly Ping Hu 臭平胡, worth only 1 tai/);
  });

  it('shows the Ping Hu hand again with a flower added, and says that is Smelly Ping Hu, 1 tai', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const card = row(/^4 tai\s*Ping Hu/).closest('[data-slot="accordion-item"]') as HTMLElement;

    const [hand, withFlower] = within(card).getAllByRole('group', { name: 'Example tiles' });

    expect(within(card).getByText(/The same hand with a flower is Smelly Ping Hu\s*: 1 tai/)).toBeVisible();
    // the same tiles, and one more: the flower
    expect(withFlower!.querySelectorAll('img').length).toBe(hand!.querySelectorAll('img').length + 1);
  });

  it('labels every full example hand “Example hand”, once, above it, and leaves picture groups to their own captions', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const cards = screen.getAllByRole('button', { expanded: false }).filter((b) => b.closest('[data-slot="accordion-item"]'));

    let withHand = 0;
    for (const trigger of cards) {
      const card = trigger.closest('[data-slot="accordion-item"]') as HTMLElement;
      const hands = within(card).queryAllByRole('group', { name: 'Example tiles' });
      const labels = within(card).queryAllByText('Example hand');
      const name = trigger.textContent;

      // no hand, no label; any hands, one label, and above the first
      expect(labels.length, `${name}: one label for its hands`).toBe(hands.length ? 1 : 0);
      if (hands.length) {
        withHand += 1;
        expect(
          labels[0]!.compareDocumentPosition(hands[0]!) & Node.DOCUMENT_POSITION_FOLLOWING,
          `${name}: label above the hand`,
        ).toBeTruthy();
      }
    }
    expect(withHand).toBeGreaterThan(10);
  });

  it('reads in order: what it is, then the hand that shows it, then what you must know', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const card = row(/^4 tai\s*Ping Hu/).closest('[data-slot="accordion-item"]') as HTMLElement;

    const summary = within(card).getByText(/Make four Chis \(runs of three in a row in one suit, like 3-4-5\)/);
    const [hand] = within(card).getAllByRole('group', { name: 'Example tiles' });
    const important = within(card).getByText('Important:');

    expect(summary.compareDocumentPosition(hand!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(hand!.compareDocumentPosition(important) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it.each([
    [/^4 tai\s*Full Colour/, /all Pongs.*Pongpong Hu.*6 tai in total/i],
    [/^2 tai\s*Half Colour/, /all Pongs.*Pongpong Hu.*4 tai in total/i],
  ])('shows %s again as all Pongs, which adds Pongpong Hu', async (title, caption) => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const card = row(title).closest('[data-slot="accordion-item"]') as HTMLElement;

    const [hand, asPongs] = within(card).getAllByRole('group', { name: 'Example tiles' });

    expect(within(card).getByText(caption)).toBeVisible();
    // the same number of tiles: the hand is all Pongs now, not one tile longer
    expect(asPongs!.querySelectorAll('img').length).toBe(hand!.querySelectorAll('img').length);
  });

  it('shows the pair of dragons that makes Four Great Blessings also All Honours', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const card = row(/^5 tai\s*Four Great Blessings/).closest('[data-slot="accordion-item"]') as HTMLElement;

    expect(within(card).getByText(/With a pair of dragons: also All Honours/)).toBeVisible();
  });

  it('puts what pays you at once under Paid instantly, with the Gang first', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await filter(user, 'Paid instantly');

    expect(rows().map((r) => r.textContent)).toEqual([
      expect.stringMatching(/Gang\s*杠/),
      // any of four numbers pays, so flower pairs come up more than animal pairs
      expect.stringMatching(/Flower Pairs/),
      expect.stringMatching(/Animal Pairs/),
    ]);
    expect(screen.queryByRole('button', { name: /Zi Mo/ })).not.toBeInTheDocument();
  });

  it('puts Ping Hu under Winning hands and Zi Mo under Bonus tai', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    await filter(user, 'Winning hands');
    expect(row(/^4 tai\s*Ping Hu/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Zi Mo/ })).not.toBeInTheDocument();

    await filter(user, 'Bonus tai');
    expect(row(/Zi Mo/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^4 tai\s*Ping Hu/ })).not.toBeInTheDocument();
  });

  it('shows each row as a tai badge, the hand name and its local term', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    expect(row(/^4 tai\s*Ping Hu\s*平胡/)).toBeInTheDocument();
    expect(row(/^2 tai\s*Pongpong Hu\s*对对胡/)).toBeInTheDocument();
    expect(row(/^\+1 tai\s*Zi Mo\s*自摸/)).toBeInTheDocument();
  });

  it('a tap expands a row to how to get it and what is good to know, and another tap closes it', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const pingHu = row(/^4 tai\s*Ping Hu\s*平胡/);
    expect(pingHu).toHaveAttribute('aria-expanded', 'false');

    await user.click(pingHu);

    expect(pingHu).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByText(
        /Make four Chis \(runs of three in a row in one suit, like 3-4-5\) and a pair, with no flowers or animals face up in front of you/,
      ),
    ).toBeVisible();
    const opened = within(pingHu.closest('[data-slot="accordion-item"]') as HTMLElement);
    expect(opened.getByText('How to get it')).toBeVisible();
    expect(opened.getByText('Good to know')).toBeVisible();
    expect(screen.getByText(/Keep tiles that are next to each other in number/)).toBeVisible();

    await user.click(pingHu);
    expect(pingHu).toHaveAttribute('aria-expanded', 'false');
  });

  it('says what each hand is without opening its card; opening adds only the extras', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    expect(
      screen.getByText(
        /Make four Chis \(runs of three in a row in one suit, like 3-4-5\) and a pair, with no flowers or animals face up in front of you/,
      ),
    ).toBeVisible();
    // The intro at the top names these headings too, so look inside the card
    const pingHuCard = () => within(row(/^4 tai\s*Ping Hu\s*平胡/).closest('[data-slot="accordion-item"]') as HTMLElement);
    expect(pingHuCard().queryByText('Good to know')).not.toBeInTheDocument();

    await user.click(row(/^4 tai\s*Ping Hu\s*平胡/));

    expect(pingHuCard().getByText('Good to know')).toBeVisible();
  });

  it('lists the cases in Good to know as bullets when there is more than one, and keeps a single one as a sentence', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const goodToKnow = (name: RegExp) =>
      within(row(name).closest('[data-slot="accordion-item"]') as HTMLElement).getByText('Good to know').parentElement as HTMLElement;

    await user.click(row(/^4 tai\s*Ping Hu\s*平胡/));
    await user.click(row(/^\+1 tai\s*Zi Mo/));

    expect(within(goodToKnow(/^4 tai\s*Ping Hu\s*平胡/)).getAllByRole('listitem').length).toBeGreaterThan(1);
    expect(within(goodToKnow(/^\+1 tai\s*Zi Mo/)).queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('opens and closes from anywhere on the card, not just its title', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);
    const pingHu = row(/^4 tai\s*Ping Hu\s*平胡/);
    const card = pingHu.closest('[data-slot="accordion-item"]') as HTMLElement;

    await user.click(within(card).getAllByRole('group', { name: 'Example tiles' })[0]!);
    expect(pingHu).toHaveAttribute('aria-expanded', 'true');

    await user.click(
      within(card).getByText(
        /Make four Chis \(runs of three in a row in one suit, like 3-4-5\) and a pair, with no flowers or animals face up in front of you/,
      ),
    );
    expect(pingHu).toHaveAttribute('aria-expanded', 'false');

    await user.click(card);
    expect(pingHu).toHaveAttribute('aria-expanded', 'true');
  });

  it('draws the example tiles on their own line, 14 for a plain hand', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    const example = within(row(/^4 tai\s*Ping Hu\s*平胡/).closest('[data-slot="accordion-item"]') as HTMLElement).getAllByRole('group', {
      name: 'Example tiles',
    })[0]!;

    expect(example.querySelectorAll('img')).toHaveLength(14);
  });

  it('shows a hand with declared Gangs as four sets of four tiles, and the concealed Gangs face down', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    const example = within(row(/Eighteen Arhats/).closest('[data-slot="accordion-item"]') as HTMLElement).getByRole('group', {
      name: 'Example tiles',
    });

    // two exposed gangs (8 tiles), two concealed gangs (2 face up each, 2 face down each) and the pair
    expect(example.querySelectorAll('img')).toHaveLength(8 + 4 + 2);
    expect(example.querySelectorAll('.tile-back')).toHaveLength(4);
  });

  it('tags the house rules, and puts what can stop a hand winning on the closed card', async () => {
    const user = userEvent.setup();
    open();
    await openGuide(user);

    expect(within(row(/Seven Pairs/)).getByText('House rule')).toBeInTheDocument();
    expect(within(row(/Men Qing/)).getByText('House rule')).toBeInTheDocument();
    expect(within(row(/Hidden Treasure/)).queryByText('House rule')).not.toBeInTheDocument();
    expect(within(row(/^2 tai\s*Pongpong Hu/)).queryByText('House rule')).not.toBeInTheDocument();

    // nothing opened: these are read before anyone relies on the hand
    for (const id of ['ping-hu', 'seven-pairs', 'hidden-treasure']) {
      // Chinese sits in spans of its own, so find the paragraph by all its words
      const words = `Important: ${guideEntry(id)!.mustKnow!}`;
      expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === words)).toBeVisible();
    }
    const cards = [...document.querySelectorAll('[data-slot="accordion-item"]')];
    expect(cards.some((card) => card.textContent?.includes('Good to know'))).toBe(false);
  });

  it('keeps the hand you were building: the Guide is a visit, not a reset', async () => {
    const user = userEvent.setup();
    open();
    await addTiles(user, ['1 Characters', '2 Characters', '3 Characters']);

    await openGuide(user);
    await user.click(screen.getByRole('button', { name: 'Calculate' }));

    expect(within(screen.getByRole('region', { name: 'Your hand' })).getByRole('status')).toHaveTextContent('3 / 14');
  });

  it('opens on How to play and marks the line, when a link asks for one there', () => {
    render(
      <GuidePage
        focusRuleId="max-tai"
        onOpenRule={() => {}}
        onLoad={() => {}}
        onOpenSettings={() => {}}
        onOpenQuickTai={() => {}}
        houseRules={DEFAULT_HOUSE_RULES}
      />,
    );

    const marked = document.querySelectorAll('[data-highlighted]');

    expect(marked).toHaveLength(1);
    expect(marked[0]).toHaveTextContent('The tai limit');
  });
});
