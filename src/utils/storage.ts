import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Updater<T> = T | ((prev: T) => T);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Merges stored data over the defaults so that keys added in newer versions
 * of the app get their default value instead of `undefined`.
 */
export function mergeWithDefaults<T>(initialValue: T, stored: unknown): T {
  if (isPlainObject(initialValue) && isPlainObject(stored)) {
    return { ...initialValue, ...stored } as T;
  }
  return stored as T;
}

/**
 * useState that is persisted to AsyncStorage as JSON.
 * Returns [value, setValue, hydrated]; `hydrated` flips to true once the stored value was read.
 */
export function useAsyncStorageState<T>(key: string, initialValue: T): [T, (next: Updater<T>) => void, boolean] {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);
  const initialRef = useRef(initialValue);
  // True once the user changed the value; prevents a slow read from overwriting it.
  const dirtyRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(key)
      .then((stored) => {
        if (!mounted || stored === null || dirtyRef.current) return;
        try {
          setValue(mergeWithDefaults(initialRef.current, JSON.parse(stored)));
        } catch {
          // Corrupted entry: keep defaults.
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

  useEffect(() => {
    if (!hydrated && !dirtyRef.current) return;
    AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
  }, [hydrated, key, value]);

  const update = useCallback((next: Updater<T>) => {
    dirtyRef.current = true;
    setValue((prev) => (typeof next === 'function' ? (next as (p: T) => T)(prev) : next));
  }, []);

  return [value, update, hydrated];
}

export const storageKeys = {
  settings: 'calm.settings.v2',
};
