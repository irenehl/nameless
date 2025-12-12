import { useColorScheme } from 'react-native';
import { Settings, ThemeColors, ThemeKey } from '../types';
import { resolveThemeKey, themeTokens } from './tokens';

export function useColors(settings: Settings): { colors: ThemeColors; themeKey: ThemeKey; system: 'light' | 'dark' | null } {
  const system = useColorScheme() ?? null;
  const themeKey = resolveThemeKey(settings.theme, system);
  return { colors: themeTokens[themeKey], themeKey, system };
}

export * from './tokens';





