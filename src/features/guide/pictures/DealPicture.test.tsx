import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { DEAL_STEPS, DealPicture } from './DealPicture';

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
afterEach(() => vi.useRealTimers());

function Stepper({ first = 0 }: { first?: number }) {
  const [step, setStep] = useState(first);
  return (
    <DealPicture step={step} onStep={setStep}>
      {null}
    </DealPicture>
  );
}

/** The numbers on the four seats, in the order East, South, West, North: each is its own text */
const tiles = () => ['East', 'South', 'West', 'North'].map((seat) => screen.getByText(seat).parentElement?.lastElementChild?.textContent);
/** Lets the picture play out: each beat is drawn before the next one is due, as on a real clock */
const settle = async () => {
  for (let i = 0; i < 30; i++) await act(() => vi.advanceTimersByTimeAsync(300));
};

describe('Drawing your tiles, step by step', () => {
  it('starts at the first step, and says what each step shows', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Stepper />);

    expect(screen.getByText('Step 1 of 6')).toBeInTheDocument();
    expect(screen.getByText('Three dice: 4 + 3 + 3 = 10.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous step' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next step' }));

    expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
    expect(screen.getByText(/10 lands on South/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous step' })).toBeEnabled();
  });

  it('cannot go past the last step', () => {
    render(<Stepper first={DEAL_STEPS - 1} />);

    expect(screen.getByRole('button', { name: 'Next step' })).toBeDisabled();
  });

  it('counts the tiles each seat holds: 12 after three rounds of four, 13 after one more, and East throws one back', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Stepper first={3} />);

    await settle();
    expect(tiles()).toEqual(['12', '12', '12', '12']);

    await user.click(screen.getByRole('button', { name: 'Next step' }));
    await settle();
    expect(tiles()).toEqual(['13', '13', '13', '13']);

    await user.click(screen.getByRole('button', { name: 'Next step' }));
    // East picks up a 14th tile first
    expect(tiles()).toEqual(['14', '13', '13', '13']);
    await settle();
    expect(tiles()).toEqual(['13', '13', '13', '13']);
    expect(screen.getByText('Discard')).toBeInTheDocument();
  });

  it('has the whole picture described in words, so a screen reader hears each step', () => {
    render(<Stepper />);

    expect(screen.getByRole('group', { name: 'Drawing your tiles, step by step' })).toBeInTheDocument();
    expect(screen.getByText('Three dice: 4 + 3 + 3 = 10.').closest('[aria-live]')).not.toBeNull();
  });
});
