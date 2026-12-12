import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEFAULT_TABLE_SETTINGS, type HouseRules, type TableSettings, type TableStakesPresetId } from '@/rules';
import { InstantPayoutTable } from './InstantPayoutTable';

const table = (stakesId: TableStakesPresetId = 'p0.50', rules: Partial<HouseRules> = {}): TableSettings => ({
  ...DEFAULT_TABLE_SETTINGS,
  stakesId,
  houseRules: { ...DEFAULT_TABLE_SETTINGS.houseRules, ...rules },
});
const rows = () =>
  within(screen.getByRole('table', { name: /Instant payouts, and what each payer hands over/ }))
    .getAllByRole('row')
    .slice(1)
    .map((row) =>
      within(row)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    );

describe('What the instant payouts pay at the table’s stakes', () => {
  it('at 50¢ / $1, each player pays $1 for a Gang or a pair, and $2 for a concealed Gang or four flowers', () => {
    render(<InstantPayoutTable settings={table()} />);

    expect(rows()).toEqual([
      ['Gang 杠', '$1 from each player'],
      ['Animal or flower pair', '$1 from each player'],
      ['Another seat’s flower pair', '$1 from that player only'],
      ['Concealed Gang 暗杠', '$2 from each player'],
      ['Four flowers of one colour', '$2 from each player'],
    ]);
  });

  it('lists them in the order Quick tai offers them, the most often met first', () => {
    render(<InstantPayoutTable settings={table()} />);

    expect(rows().map(([name]) => name)).toEqual([
      'Gang 杠',
      'Animal or flower pair',
      'Another seat’s flower pair',
      'Concealed Gang 暗杠',
      'Four flowers of one colour',
    ]);
  });

  it('follows the stakes: 30¢ / 60¢ pays 60¢ and $1.20', () => {
    render(<InstantPayoutTable settings={table('sanLiuBan')} />);

    expect(rows().map(([, pays]) => pays)).toEqual([
      '60¢ from each player',
      '60¢ from each player',
      '60¢ from that player only',
      '$1.20 from each player',
      '$1.20 from each player',
    ]);
  });

  it('with “Exposed Gang: discarder pays” on, the thrower alone pays all three shares for a Gang', () => {
    render(<InstantPayoutTable settings={table('p0.50', { gangDiscarderPays: true })} />);

    expect(rows()[0]).toEqual(['Gang 杠', '$3 from whoever threw the tile']);
  });

  it('says a pair held in your first tiles pays double, when the table plays An Yao 2×', () => {
    const { rerender } = render(<InstantPayoutTable settings={table('p0.50', { anYaoDouble: true })} />);
    expect(screen.getByText(/pays double/)).toBeInTheDocument();

    rerender(<InstantPayoutTable settings={table('p0.50', { anYaoDouble: false })} />);
    expect(screen.queryByText(/pays double/)).not.toBeInTheDocument();
  });
});
