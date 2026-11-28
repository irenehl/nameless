import type { ComponentType } from 'react';
import { ConnectDotsScreen } from './connect-dots/ConnectDotsScreen';
import { CountingScreen } from './counting/CountingScreen';

/** Props every game screen receives from the app shell. */
export type GameScreenProps = {
  onExit: () => void;
};

export type GameDefinition = {
  id: string;
  title: string;
  description: string;
  badge?: string;
  Screen: ComponentType<GameScreenProps>;
};

/**
 * Registry of playable games. To add a game: create `src/features/<game>/`,
 * export a screen that accepts `GameScreenProps`, and add an entry here.
 * The home screen and navigation pick it up automatically.
 */
export const games: readonly GameDefinition[] = [
  {
    id: 'counting',
    title: 'Counting Calm',
    description: 'Tap numbers, letters, evens, and odds in order. Gentle breathing pauses guide your tempo.',
    badge: 'Steady focus',
    Screen: CountingScreen,
  },
  {
    id: 'connect-dots',
    title: 'Connect the Dots',
    description: 'Drag lines between numbered dots to reveal geometric patterns and settle attention.',
    badge: 'New',
    Screen: ConnectDotsScreen,
  },
];

export function findGame(id: string | null): GameDefinition | undefined {
  return id ? games.find((g) => g.id === id) : undefined;
}
