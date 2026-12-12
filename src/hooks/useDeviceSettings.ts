import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { TableSettings, Wind } from '@/rules';
import {
  loadDeviceSettings,
  markStillPlaying,
  NEW_GAME_AFTER_MS,
  saveDeviceSettings,
  type DeviceSettings,
  type SettingsStorage,
} from '@/lib/deviceSettings';

interface Reactions {
  /** The saved settings changed, so the calculator should use them */
  onApply: (settings: DeviceSettings) => void;
  /** The player came back after long enough that it is a new game: the hand starts empty */
  onNewGame: () => void;
}

/**
 * The table's saved settings: Table Stakes, House Rules and the Round Wind. They are remembered on the device, and
 * coming back after 6 hours away starts a new game. The calculator is told through `Reactions`, so this hook doesn't
 * need to know about it.
 */
export function useDeviceSettings(storage: SettingsStorage, { onApply, onNewGame }: Reactions) {
  const [deviceSettings, setDeviceSettings] = useState<DeviceSettings>(() => loadDeviceSettings(storage));

  const updateTableSettings = (table: TableSettings) => {
    const next = { ...deviceSettings, ...table };
    setDeviceSettings(next);
    onApply(next);
    saveDeviceSettings(storage, next);
  };

  const updateRoundWind = (roundWind: Wind) => {
    const next = { ...deviceSettings, roundWind };
    setDeviceSettings(next);
    saveDeviceSettings(storage, next);
  };

  // Leaving notes the time. Coming back picks up whatever is saved by then, since another open copy may have changed
  // it; and coming back after long enough is a new game, even if the page stayed open all along: the East round
  // again, with an empty hand
  const leftAt = useRef<number>(undefined);
  // An Effect Event, so it sees the latest settings and hand while the listener is attached just once
  const onVisibility = useEffectEvent(() => {
    if (document.visibilityState === 'hidden') {
      leftAt.current = Date.now();
      return markStillPlaying(storage, deviceSettings);
    }
    // Go by the clock: the round alone can't tell, since a game that ended in the East round looks like a new one
    const newGame = leftAt.current !== undefined && Date.now() - leftAt.current >= NEW_GAME_AFTER_MS;
    // Where the phone won't let anything be saved, what is on screen is all there is
    if (storage.read() !== null) {
      const saved = loadDeviceSettings(storage);
      setDeviceSettings(saved);
      onApply(saved);
    } else if (newGame) setDeviceSettings({ ...deviceSettings, roundWind: 'east' });
    if (newGame) onNewGame();
  });
  useEffect(() => {
    const listener = () => onVisibility();
    document.addEventListener('visibilitychange', listener);
    return () => document.removeEventListener('visibilitychange', listener);
  }, []);

  return { deviceSettings, updateTableSettings, updateRoundWind };
}
