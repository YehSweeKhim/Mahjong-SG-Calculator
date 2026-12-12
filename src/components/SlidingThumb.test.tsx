import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SlidingThumb } from './SlidingThumb';

// jsdom has no layout; give every element a width so the thumb can measure
beforeEach(() => Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get: () => 80 }));
afterEach(() => delete (HTMLElement.prototype as unknown as Record<string, unknown>).offsetWidth);

function Control({ chosen }: { chosen?: 'one' | 'two' }) {
  return (
    <div data-testid="track">
      <SlidingThumb selector="[data-on]" choice={chosen} />
      <button type="button" data-on={chosen === 'one' || undefined}>
        One
      </button>
      <button type="button" data-on={chosen === 'two' || undefined}>
        Two
      </button>
    </div>
  );
}

describe('SlidingThumb', () => {
  it('takes the size of the chosen option, and marks the control ready', () => {
    const { getByTestId } = render(<Control chosen="one" />);

    expect(getByTestId('track')).toHaveAttribute('data-thumb', 'ready');
    expect((getByTestId('track').firstElementChild as HTMLElement).style.width).toBe('80px');
  });

  it('slides to the newly chosen option', () => {
    // Where each option sits: the second is 80px along
    Object.defineProperty(HTMLElement.prototype, 'offsetLeft', { configurable: true, get: () => 0 });
    const left = vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
      return this.textContent === 'Two' ? 80 : 0;
    });
    const { getByTestId, rerender } = render(<Control chosen="one" />);
    const thumb = getByTestId('track').firstElementChild as HTMLElement;
    expect(thumb.style.translate).toBe('0px');

    rerender(<Control chosen="two" />);

    expect(thumb.style.translate).toBe('80px');
    left.mockRestore();
    delete (HTMLElement.prototype as unknown as Record<string, unknown>).offsetLeft;
  });

  it('goes away when nothing is chosen, as on a page the nav has no tab for', () => {
    const { getByTestId, rerender } = render(<Control chosen="one" />);

    rerender(<Control />);

    expect(getByTestId('track')).not.toHaveAttribute('data-thumb');
  });

  it('watches the control for size changes once, however often it redraws', () => {
    const made = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor() {
          made();
        }
        observe() {}
        disconnect() {}
      },
    );
    const { rerender } = render(<Control chosen="one" />);

    rerender(<Control chosen="two" />);
    rerender(<Control chosen="one" />);

    expect(made).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
