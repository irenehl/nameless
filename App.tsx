import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SettingsProvider, useSettings } from './src/state/settings';
import { useColors, palettes } from './src/theme';
import { CountingScreen } from './src/features/counting/CountingScreen';
import { HomeScreen } from './src/features/home/HomeScreen';
import { ConnectDotsScreen } from './src/features/connect-dots/ConnectDotsScreen';

type Screen = 'home' | 'counting' | 'connect-dots';

function AppShell() {
  const { settings, setSettings, hydrated } = useSettings();
  const { colors, themeKey } = useColors(settings);
  const palette = palettes[settings.palette] || palettes.pastel;
  const [screen, setScreen] = useState<Screen>('home');

  const handleNavigate = (next: Screen) => setScreen(next);
  const handleHome = () => setScreen('home');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <StatusBar style={themeKey === 'dark' ? 'light' : 'dark'} />
      <View style={styles.flex1}>
        {screen === 'home' && (
          <HomeScreen
            colors={colors}
            palette={palette}
            settings={settings}
            setSettings={setSettings}
            hydrated={hydrated}
            onOpenCounting={() => handleNavigate('counting')}
            onOpenConnectDots={() => handleNavigate('connect-dots')}
          />
        )}

        {screen === 'counting' && (
          <CountingScreen
            colors={colors}
            palette={palette}
            settings={settings}
            setSettings={setSettings}
            hydrated={hydrated}
            onNavigateHome={handleHome}
          />
        )}

        {screen === 'connect-dots' && (
          <ConnectDotsScreen
            colors={colors}
            palette={palette}
            settings={settings}
            setSettings={setSettings}
            hydrated={hydrated}
            onNavigateHome={handleHome}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AppShell />
    </SettingsProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
});
