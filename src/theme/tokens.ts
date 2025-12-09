import { ThemeColors, ThemeKey, ThemeSetting } from '../types';

export const palettes = {
  pastel: ['#C4D7F2', '#F2D4C4', '#D4F2E7', '#E7D4F2', '#F2EAC4'] as const,
  colorBlindSafe: ['#4E79A7', '#59A14F', '#E15759', '#76B7B2', '#F28E2B'] as const,
  ocean: ['#0077B6', '#0096C7', '#48CAE4', '#90E0EF', '#ADE8F4'] as const,
  forest: ['#2D6A4F', '#40916C', '#52B788', '#74C69D', '#95D5B2'] as const,
  sunset: ['#EE6C4D', '#F38D68', '#F7AE84', '#FBCFA0', '#FDE4BC'] as const,
  calm: ['#B8C0FF', '#C8B6FF', '#E7C6FF', '#FFD6FF', '#FFF1F2'] as const,
};

export const themeTokens: Record<ThemeKey, ThemeColors> = {
  light: {
    bg: '#F9FAFB',
    card: '#FFFFFF',
    text: '#0F172A',
    muted: '#475569',
    border: '#E2E8F0',
    accent: '#7C3AED',
  },
  dark: {
    bg: '#0B1221',
    card: '#111827',
    text: '#E2E8F0',
    muted: '#94A3B8',
    border: '#1E293B',
    accent: '#A78BFA',
  },
};

export function resolveThemeKey(theme: ThemeSetting, system: 'light' | 'dark' | null): ThemeKey {
  if (theme === 'system') {
    return system === 'dark' ? 'dark' : 'light';
  }
  return theme;
}

export function pickTextColor(accent: string): string {
  const hex = accent.replace('#', '');
  const value = hex.length === 6 ? parseInt(hex, 16) : 0;
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#0B1221' : '#F8FAFC';
}

