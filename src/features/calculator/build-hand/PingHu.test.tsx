import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '@/App';
import { createMemoryStorage } from '@/test/memoryStorage';
import { addTiles, openTableSettings, payoutAmount, payoutRegion, type User } from '@/test/test-utils';

// Four chis (2-3-4 characters, 4-5-6 circles, 6-7-8 bamboo, 3-4-5 bamboo) and a pair of 5 circles
const HAND = [
  '2 Characters',
  '3 Characters',
  '4 Characters',
  '4 Circles',
  '5 Circles',
  '6 Circles',
  '6 Bamboo',
  '7 Bamboo',
  '8 Bamboo',
  '3 Bamboo',
  '4 Bamboo',
  '5 Bamboo',
  '5 Circles',
  '5 Circles',
];
/** A note by its whole text: its Chinese sits in spans of its own, so no single text node holds the words */
const note = (words: string | RegExp) => (_: string, element: Element | null) =>
  element?.tagName === 'P' &&
  [...element.childNodes].some((n) => n.nodeType === Node.ELEMENT_NODE || n.nodeType === Node.TEXT_NODE) &&
  (typeof words === 'string' ? (element.textContent ?? '').replace(/\s+/g, ' ').includes(words) : words.test(element.textContent ?? ''));

/** The same 14 tiles with one tapped in last, because the last tile tapped in is the winning tile */
const wonOn = (tile: string) => [...HAND.filter((_, i) => i !== HAND.indexOf(tile)), tile];
const open = () => render(<App storage={createMemoryStorage()} />);
const bonusTile = (user: User, name: RegExp) =>
  user.click(within(screen.getByRole('region', { name: 'Flowers & animals' })).getByRole('button', { name }));

describe('Ping Hu on screen', () => {
  it('a two-sided wait won on a discard is Ping Hu, 4 tai', async () => {
    const user = userEvent.setup();
    open();

    await addTiles(user, wonOn('4 Characters')); // 2-3 waiting on the 1 or the 4: two-sided

    // 4 tai at 50¢ / $1, Shooter pay
    expect(payoutAmount()).toBe('$16.00');
    const scored = within(payoutRegion()).getByRole('list', { name: 'How you scored 4 tai' });
    expect(
      within(scored)
        .getAllByRole('listitem')
        .map((li) => li.textContent?.replace('Why?', '')),
    ).toEqual(['Ping Hu (平胡)+4 tai']);
  });

  it('says why a hand is not Ping Hu, on the card where the amount would be', async () => {
    const user = userEvent.setup();
    open();

    await addTiles(user, wonOn('3 Characters')); // the middle of 2-3-4

    expect(within(payoutRegion()).getByText('Not a win yet')).toBeInTheDocument();
    expect(
      within(payoutRegion()).getByText(
        note(
          'Not Ping Hu 平胡: won on a discard, and 3 Characters completes a middle wait. Ping Hu 平胡 needs a two-sided wait. Tap another tile in your hand to make it the winning tile, or switch to Self-draw.',
        ),
      ),
    ).toBeInTheDocument();
  });

  it('the same hand self-drawn is Ping Hu with Zi Mo, 5 tai: any wait is fine', async () => {
    const user = userEvent.setup();
    open();
    await addTiles(user, wonOn('3 Characters'));

    await user.click(screen.getByRole('radio', { name: /Self-draw/ }));

    // 5 tai self-drawn at 50¢ / $1: $16 from each of three
    expect(payoutAmount()).toBe('$48.00');
  });

  it('tapping another tile as the winning tile re-evaluates the hand', async () => {
    const user = userEvent.setup();
    open();
    await addTiles(user, wonOn('3 Characters'));
    expect(within(payoutRegion()).getByText('Not a win yet')).toBeInTheDocument();

    await user.click(
      within(screen.getByRole('region', { name: 'Your hand' })).getAllByRole('button', {
        name: '4 Characters. Make this the winning tile',
      })[0] as HTMLElement,
    );

    expect(payoutAmount()).toBe('$16.00');
  });

  it('a bonus tile makes it a Smelly Ping Hu, 1 tai, with a note in the receipt', async () => {
    const user = userEvent.setup();
    open();
    await addTiles(user, wonOn('4 Characters'));

    await bonusTile(user, /^Red 2 flower/); // a flower for the South seat, so it scores nothing for East

    expect(payoutAmount()).toBe('$2.00');
    const receipt = within(payoutRegion());
    expect(
      receipt.getByText(note('Smelly Ping Hu 臭平胡: 1 tai, because you hold a flower or animal. Without it this is Ping Hu 平胡, 4 tai.')),
    ).toBeInTheDocument();
  });

  it('a round-wind pair is refused until Wind pair in Ping Hu is turned on in Table settings', async () => {
    const user = userEvent.setup();
    open();
    // chis with a pair of East winds, the round wind (and your seat wind: East), so use the South seat
    await user.click(within(screen.getByRole('radiogroup', { name: 'Your seat' })).getByRole('radio', { name: 'South' }));
    await addTiles(user, [
      '2 Characters',
      '3 Characters',
      '4 Characters',
      '4 Circles',
      '5 Circles',
      '6 Circles',
      '6 Bamboo',
      '7 Bamboo',
      '8 Bamboo',
      '3 Bamboo',
      '4 Bamboo',
      '5 Bamboo',
      'East wind',
      'East wind',
    ]);
    // the East wind pair won the hand: a pair wait, so use a self-draw to isolate the pair rule
    await user.click(screen.getByRole('radio', { name: /Self-draw/ }));
    expect(
      within(payoutRegion()).getByText(
        note(/Not Ping Hu 平胡: the pair is the round’s wind \(East wind\)\. Turn on Wind pair in Ping Hu \(平胡\)/),
      ),
    ).toBeInTheDocument();

    await openTableSettings(user);
    await user.click(screen.getByRole('switch', { name: /Wind pair in Ping Hu/ }));
    await user.click(screen.getByRole('button', { name: /Stakes/ }));

    // ping hu 4 + Zi Mo 1 = 5 tai self-drawn
    expect(payoutAmount()).toBe('$48.00');
  });
});
