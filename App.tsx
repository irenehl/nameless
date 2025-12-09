import React from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SettingsProvider, useSettings } from './src/state/settings';
import { useColors, palettes } from './src/theme';
import { CountingScreen } from './src/features/counting/CountingScreen';

function AppShell() {
  const { settings, setSettings, hydrated } = useSettings();
  const { colors, themeKey } = useColors(settings);
  const palette = palettes[settings.palette] || palettes.pastel;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <StatusBar style={themeKey === 'dark' ? 'light' : 'dark'} />
      <View style={styles.flex1}>
        <CountingScreen
          colors={colors}
          palette={palette}
          settings={settings}
          setSettings={setSettings}
          hydrated={hydrated}
        />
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
