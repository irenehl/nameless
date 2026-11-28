import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { DecorativeDots } from '../../components/DecorativeDots';
import { SettingsModal } from '../../components/SettingsModal';
import { useSettings } from '../../state/settings';
import { useAppTheme } from '../../theme';
import { games } from '../games';
import { GameCard } from './GameCard';

type Props = {
  onOpenGame: (id: string) => void;
};

export function HomeScreen({ onOpenGame }: Props) {
  const { settings } = useSettings();
  const { colors, palette } = useAppTheme();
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
          {games.map((game) => (
            <GameCard
              key={game.id}
              title={game.title}
              description={game.description}
              badge={game.badge}
              colors={colors}
              palette={palette}
              onPress={() => onOpenGame(game.id)}
            />
          ))}
        </View>

        <View style={styles.actions}>
          <Button title="Open settings" variant="ghost" colors={colors} onPress={() => setSettingsOpen(true)} />
        </View>
      </ScrollView>

      <SettingsModal visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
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

