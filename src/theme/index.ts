import { useColorScheme } from 'react-native';
import { useSettings } from '../state/settings';
import { ThemeColors, ThemeKey } from '../types';
import { palettes, resolveThemeKey, themeTokens } from './tokens';

export type AppTheme = {
  colors: ThemeColors;
  palette: readonly string[];
  themeKey: ThemeKey;
};

/** Resolved colors and palette for the current settings + system color scheme. */
export function useAppTheme(): AppTheme {
  const { settings } = useSettings();
  const system = useColorScheme();
  const themeKey = resolveThemeKey(settings.theme, system === 'dark' ? 'dark' : system === 'light' ? 'light' : null);
  return {
    colors: themeTokens[themeKey],
    palette: palettes[settings.palette] ?? palettes.pastel,
    themeKey,
  };
}

export * from './tokens';
