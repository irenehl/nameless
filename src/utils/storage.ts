import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useAsyncStorageState<T>(
  key: string,
  initialValue: T
): [T, (next: T | ((prev: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(key)
      .then((stored) => {
        if (stored !== null && mounted) {
          setValue(JSON.parse(stored) as T);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, [key]);

  const update = (next: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
      AsyncStorage.setItem(key, JSON.stringify(resolved)).catch(() => {});
      return resolved;
    });
  };

  return [value, update, hydrated];
}

export const storageKeys = {
  settings: 'calm.settings.v2',
  moodLogs: 'calm.mood.logs.v1',
  breathingLogs: 'calm.breathing.logs.v1',
  groundingLogs: 'calm.grounding.logs.v1',
  bubbleSessions: 'calm.bubble.sessions.v1',
  flags: 'calm.app.flags.v1',
};





