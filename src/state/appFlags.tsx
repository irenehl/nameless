import React, { createContext, useContext, useMemo } from 'react';
import { storageKeys, useAsyncStorageState } from '../utils/storage';

export type AppFlags = {
  firstRunCompleted: boolean;
};

const defaultFlags: AppFlags = {
  firstRunCompleted: false,
};

type FlagsContextValue = {
  flags: AppFlags;
  setFlags: (next: AppFlags | ((prev: AppFlags) => AppFlags)) => void;
  hydrated: boolean;
};

const FlagsContext = createContext<FlagsContextValue>({
  flags: defaultFlags,
  setFlags: () => {},
  hydrated: false,
});

export function AppFlagsProvider({ children }: { children: React.ReactNode }) {
  const [flags, setFlags, hydrated] = useAsyncStorageState<AppFlags>(storageKeys.flags, defaultFlags);

  const value = useMemo(
    () => ({
      flags,
      setFlags,
      hydrated,
    }),
    [flags, setFlags, hydrated]
  );

  return <FlagsContext.Provider value={value}>{children}</FlagsContext.Provider>;
}

export function useAppFlags() {
  return useContext(FlagsContext);
}





