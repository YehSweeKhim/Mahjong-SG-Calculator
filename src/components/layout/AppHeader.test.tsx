import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AppHeader, type Tab } from './AppHeader';

const header = (tab: Tab, onShow = vi.fn(), pill = <span>the pill</span>) =>
  render(<AppHeader tab={tab} stakes="50¢ / $1" scrolled={false} onShow={onShow} pill={pill} />);

describe('AppHeader', () => {
  it('marks the current page in the nav and changes page on a click', async () => {
    const user = userEvent.setup();
    const onShow = vi.fn();
    header('calculate', onShow);

    expect(screen.getByRole('button', { name: 'Calculate' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Guide' })).not.toHaveAttribute('aria-current');
    await user.click(screen.getByRole('button', { name: 'Guide' }));
    expect(onShow).toHaveBeenCalledWith('guide');
  });

  it('gives each tab an icon beside its name, hidden from screen readers so the name stays just “Calculate” or “Guide”', () => {
    header('calculate');

    for (const name of ['Calculate', 'Guide']) {
      const tab = screen.getByRole('button', { name });
      const icon = tab.querySelector('svg');
      expect(icon, `${name} has an icon`).not.toBeNull();
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(tab).toHaveTextContent(new RegExp(`^${name}$`));
    }
  });

  it('shows the table pill only on the Calculate page', () => {
    const { unmount } = header('calculate');
    expect(screen.getByText('the pill')).toBeInTheDocument();
    unmount();

    header('guide');
    expect(screen.queryByText('the pill')).not.toBeInTheDocument();
  });

  it('opens Table settings from the stakes button, and the same button goes back', async () => {
    const user = userEvent.setup();
    const onShow = vi.fn();
    const { unmount } = header('calculate', onShow);

    const stakes = screen.getByRole('button', { name: 'Stakes 50¢ / $1. Table settings' });
    expect(stakes).toHaveAttribute('aria-pressed', 'false');
    await user.click(stakes);
    expect(onShow).toHaveBeenLastCalledWith('settings');
    unmount();

    header('settings', onShow);
    const open = screen.getByRole('button', { name: 'Stakes 50¢ / $1. Table settings' });
    expect(open).toHaveAttribute('aria-pressed', 'true');
    await user.click(open);
    expect(onShow).toHaveBeenLastCalledWith('calculate');
  });

  it('takes you home from the logo', async () => {
    const user = userEvent.setup();
    const onShow = vi.fn();
    header('guide', onShow);

    await user.click(screen.getByRole('button', { name: 'Mahjong SG home' }));

    expect(onShow).toHaveBeenCalledWith('calculate');
  });
});
