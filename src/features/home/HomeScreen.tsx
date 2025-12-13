import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { DecorativeDots } from '../../components/DecorativeDots';
import { SettingsModal } from '../../components/SettingsModal';
import { Settings, ThemeColors } from '../../types';
import { GameCard } from './GameCard';

type Props = {
  colors: ThemeColors;
  palette: readonly string[];
  settings: Settings;
  setSettings: (next: Settings | ((prev: Settings) => Settings)) => void;
  hydrated: boolean;
  onOpenCounting: () => void;
  onOpenConnectDots: () => void;
};

export function HomeScreen({ colors, palette, settings, setSettings, hydrated, onOpenCounting, onOpenConnectDots }: Props) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <DecorativeDots colors={colors} palette={palette} reduceMotion={settings.reduceMotion} style={styles.dots} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={[styles.title, { color: colors.text }]}>Find your calm</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Choose a soothing activity. Move slowly, breathe deeply, no rush.
          </Text>
        </View>

        <View style={styles.cardStack}>
          <GameCard
            title="Counting Calm"
            description="Tap numbers, letters, evens, and odds in order. Gentle breathing pauses guide your tempo."
            colors={colors}
            palette={palette}
            badge="Steady focus"
            onPress={onOpenCounting}
          />
          <GameCard
            title="Connect the Dots"
            description="Drag lines between numbered dots to reveal geometric patterns and settle attention."
            colors={colors}
            palette={palette}
            badge="New"
            onPress={onOpenConnectDots}
          />
        </View>

        <View style={styles.actions}>
          <Button title="Open settings" variant="ghost" colors={colors} onPress={() => setSettingsOpen(true)} />
        </View>
      </ScrollView>

      <SettingsModal
        visible={settingsOpen}
        colors={colors}
        settings={settings}
        setSettings={setSettings}
        hydrated={hydrated}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dots: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  hero: {
    gap: 8,
    paddingVertical: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  cardStack: {
    gap: 12,
  },
  actions: {
    marginTop: 12,
  },
});

