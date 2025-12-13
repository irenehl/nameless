import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemeColors } from '../types';

type Props = {
  title: string;
  subtitle?: string;
  colors: ThemeColors;
  onBack?: () => void;
  onSettings?: () => void;
  rightSlot?: React.ReactNode;
};

export function GameHeader({ title, subtitle, colors, onBack, onSettings, rightSlot }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {onBack && (
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [styles.pill, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Back to home"
          >
            <Text style={[styles.pillLabel, { color: colors.text }]}>Home</Text>
          </Pressable>
        )}
        <Text style={[styles.title, { color: colors.text }, !onBack && styles.titleNoBack]} numberOfLines={1}>
          {title}
        </Text>
        {onSettings && (
          <Pressable
            onPress={onSettings}
            style={({ pressed }) => [styles.pill, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
          >
            <Text style={[styles.pillLabel, { color: colors.text }]}>⚙</Text>
          </Pressable>
        )}
      </View>
      {!!subtitle && <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text>}
      {rightSlot && <View style={styles.rightSlotRow}>{rightSlot}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
  },
  titleNoBack: {
    flex: 0,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  rightSlotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 2,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillLabel: {
    fontWeight: '600',
    fontSize: 14,
  },
});

