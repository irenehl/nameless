export type ThemeSetting = 'system' | 'light' | 'dark';
export type ThemeKey = 'light' | 'dark';
export type PaletteKey = 'pastel' | 'colorBlindSafe' | 'ocean' | 'forest' | 'sunset' | 'calm';

export type Settings = {
  theme: ThemeSetting;
  palette: PaletteKey;
  haptics: boolean;
  reduceMotion: boolean;
};

export type ThemeColors = {
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
};

export type ConnectDot = {
  id: number;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  label: string;
};

export type ConnectPattern = {
  id: string;
  name: string;
  description: string;
  dots: ConnectDot[];
};

export type ConnectStatus = 'intro' | 'drawing' | 'pause' | 'interlude' | 'done';
