export type ThemeSetting = 'system' | 'light' | 'dark';
export type ThemeKey = 'light' | 'dark';
export type PaletteKey = 'pastel' | 'colorBlindSafe' | 'ocean' | 'forest' | 'sunset' | 'calm';

export type ActivityKey = 'breathing' | 'grounding' | 'fidget' | 'log';
export type TabKey = 'home' | 'history' | 'settings';

export type Settings = {
  theme: ThemeSetting;
  palette: PaletteKey;
  mute: boolean;
  haptics: boolean;
  sound: boolean;
  reduceMotion: boolean;
  moodPromptEnabled: boolean;
  crisisDefault: 'breathing' | 'fidget';
};

export type MoodLog = {
  id: string;
  activity: ActivityKey;
  start: number;
  end: number;
  pre: number;
  post: number;
  note?: string;
};

export type MoodStats = {
  averageDelta: number;
  streak: number;
  total: number;
};

export type ThemeColors = {
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
};

export type BreathingStep = {
  label: 'Inhale' | 'Hold' | 'Exhale';
  duration: number;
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
