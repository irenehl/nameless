import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemeColors } from '../../types';

type Props = {
  title: string;
  description: string;
  colors: ThemeColors;
  palette: readonly string[];
  onPress: () => void;
  badge?: string;
};

export function GameCard({ title, description, colors, palette, onPress, badge }: Props) {
  const accent = palette[0] ?? colors.accent;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          borderColor: accent,
          backgroundColor: colors.card,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {badge && (
          <View style={[styles.badge, { backgroundColor: `${accent}22`, borderColor: accent }]}>
            <Text style={[styles.badgeLabel, { color: colors.text }]}>{badge}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.description, { color: colors.muted }]}>{description}</Text>
      <View style={styles.paletteRow}>
        {palette.slice(0, 4).map((c, idx) => (
          <View key={idx} style={[styles.swatch, { backgroundColor: c }]} />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderRadius: 18,
    padding: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  paletteRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  badge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeLabel: {
    fontWeight: '700',
    fontSize: 12,
  },
});

