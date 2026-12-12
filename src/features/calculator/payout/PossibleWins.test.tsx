import { render, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '@/App';
import { createMemoryStorage } from '@/test/memoryStorage';
import { addTiles, payoutRegion } from '@/test/test-utils';

const open = (saved: string | null = null) => render(<App storage={createMemoryStorage(saved)} />);
const table = () => within(payoutRegion()).queryByRole('table', { name: /^What you could win/ });
/** Each row as it reads across: the tai, then what you collect by discard and by self-draw */
const rows = () =>
  within(table()!)
    .getAllByRole('row')
    .slice(1)
    .map((row) => [...row.querySelectorAll('th, td')].map((cell) => cell.textContent));

describe('Before the hand is complete, the payout shows what you could win', () => {
  it('lists what you would collect for each tai, up to the limit', () => {
    open();

    // 50¢ / $1
    expect(rows()).toEqual([
      ['1', '$2.00', '$3.00'],
      ['2', '$4.00', '$6.00'],
      ['3', '$8.00', '$12.00'],
      ['4', '$16.00', '$24.00'],
      ['5', '$32.00', '$48.00'],
    ]);
  });

  it('follows your stakes and tai limit', () => {
    open(JSON.stringify({ stakesId: 'p2.00', maxTai: 8 }));

    expect(table()).toHaveAccessibleName('What you could win at $2 / $4');
    expect(rows()).toHaveLength(8);
    expect(rows()[0]).toEqual(['1', '$8.00', '$12.00']);
  });

  it('gives way to who pays once the hand wins', async () => {
    const user = userEvent.setup();
    open();
    await addTiles(user, ['1 Circles', '1 Circles', '1 Circles', '2 Circles', '2 Circles', '2 Circles', '3 Circles']);
    expect(table()).toBeInTheDocument();

    await addTiles(user, ['3 Circles', '3 Circles', '4 Circles', '4 Circles', '4 Circles', '5 Circles', '5 Circles']);

    expect(table()).not.toBeInTheDocument();
    expect(within(payoutRegion()).getByRole('heading', { name: 'Who pays' })).toBeInTheDocument();
  });

  // On a phone the table is shut under the card until asked for, so it doesn't push the tiles down
  it('opens and shuts from a button on the card', async () => {
    const user = userEvent.setup();
    open();
    const button = within(payoutRegion()).getByRole('button', { name: 'See what you could win' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await user.click(button);

    expect(button).toHaveAccessibleName('Hide what you could win');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(payoutRegion()).toHaveClass('receipt-open');
  });
});
