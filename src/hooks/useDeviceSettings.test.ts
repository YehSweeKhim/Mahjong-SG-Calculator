import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_TABLE_SETTINGS } from '@/rules';
import { loadDeviceSettings, saveDeviceSettings } from '@/lib/deviceSettings';
import { createMemoryStorage } from '@/test/memoryStorage';
import { useDeviceSettings } from './useDeviceSettings';

const HOUR = 60 * 60 * 1000;

function setVisibility(state: 'hidden' | 'visible') {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

function open(storage = createMemoryStorage()) {
  const onApply = vi.fn();
  const onNewGame = vi.fn();
  const hook = renderHook(() => useDeviceSettings(storage, { onApply, onNewGame }));
  return { ...hook, storage, onApply, onNewGame };
}

afterEach(() => {
  vi.restoreAllMocks();
  delete (document as { visibilityState?: string }).visibilityState;
});

describe('useDeviceSettings', () => {
  it('starts from what is saved on the device', () => {
    const storage = createMemoryStorage();
    saveDeviceSettings(storage, { ...DEFAULT_TABLE_SETTINGS, stakesId: 'p1.00', roundWind: 'south' });

    const { result } = open(storage);

    expect(result.current.deviceSettings.stakesId).toBe('p1.00');
    expect(result.current.deviceSettings.roundWind).toBe('south');
  });

  it('saves a change to the table settings, and tells the calculator about it', () => {
    const { result, storage, onApply } = open();

    act(() => result.current.updateTableSettings({ ...DEFAULT_TABLE_SETTINGS, maxTai: 8 }));

    expect(result.current.deviceSettings.maxTai).toBe(8);
    expect(loadDeviceSettings(storage).maxTai).toBe(8);
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ maxTai: 8 }));
  });

  it('saves a change of round wind without telling the calculator, which keeps its own round for the hand', () => {
    const { result, storage, onApply } = open();

    act(() => result.current.updateRoundWind('west'));

    expect(result.current.deviceSettings.roundWind).toBe('west');
    expect(loadDeviceSettings(storage).roundWind).toBe('west');
    expect(onApply).not.toHaveBeenCalled();
  });

  it('keeps the round, and the hand, after a short break', () => {
    let now = Date.UTC(2026, 11, 10, 12);
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    const { result, onNewGame } = open();
    act(() => result.current.updateRoundWind('south'));

    setVisibility('hidden');
    now += HOUR;
    setVisibility('visible');

    expect(result.current.deviceSettings.roundWind).toBe('south');
    expect(onNewGame).not.toHaveBeenCalled();
  });

  it('starts a new game at the East round after 6 hours away, even though the page stayed open', () => {
    let now = Date.UTC(2026, 11, 10, 12);
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    const { result, onApply, onNewGame } = open();
    act(() => result.current.updateRoundWind('south'));

    setVisibility('hidden');
    now += 7 * HOUR;
    setVisibility('visible');

    expect(result.current.deviceSettings.roundWind).toBe('east');
    expect(onNewGame).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ roundWind: 'east' }));
  });

  it('starts a new game from what is on screen where nothing can be saved', () => {
    let now = Date.UTC(2026, 11, 10, 12);
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    const { result, onNewGame } = open({ read: () => null, write: () => {} });
    act(() => result.current.updateRoundWind('north'));

    setVisibility('hidden');
    now += 7 * HOUR;
    setVisibility('visible');

    expect(result.current.deviceSettings.roundWind).toBe('east');
    expect(onNewGame).toHaveBeenCalledTimes(1);
  });
});
