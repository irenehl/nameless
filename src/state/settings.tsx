import React, { createContext, useContext, useMemo } from 'react';
import { Settings } from '../types';
import { storageKeys, useAsyncStorageState } from '../utils/storage';

type SettingsContextValue = {
  settings: Settings;
  setSettings: (next: Settings | ((prev: Settings) => Settings)) => void;
  hydrated: boolean;
};

export const defaultSettings: Settings = {
  theme: 'system',
  palette: 'pastel',
  haptics: false,
  reduceMotion: false,
};

const SettingsContext = createContext<SettingsContextValue>({
  settings: defaultSettings,
  setSettings: () => {},
  hydrated: false,
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings, hydrated] = useAsyncStorageState<Settings>(storageKeys.settings, defaultSettings);

  const value = useMemo<SettingsContextValue>(() => ({ settings, setSettings, hydrated }), [settings, setSettings, hydrated]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
