import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { SettingsProvider } from './src/state/settings';
import { useAppTheme } from './src/theme';
import { HomeScreen } from './src/features/home/HomeScreen';
import { findGame } from './src/features/games';

function AppShell() {
  const { colors, themeKey } = useAppTheme();
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const activeGame = findGame(activeGameId);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <StatusBar style={themeKey === 'dark' ? 'light' : 'dark'} />
      {activeGame ? (
        <activeGame.Screen key={activeGame.id} onExit={() => setActiveGameId(null)} />
      ) : (
        <HomeScreen onOpenGame={setActiveGameId} />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <AppShell />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
});
