import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ThemeColors } from '../../../types';

export const DOT_SIZE = 52;
export const DOT_RADIUS = DOT_SIZE / 2;

type Props = {
  x: number;
  y: number;
  label: string;
  colors: ThemeColors;
  palette: readonly string[];
  done: boolean;
  active: boolean;
  target: boolean;
};

export function Dot({ x, y, label, colors, palette, done, active, target }: Props) {
  const accent = palette[0] ?? colors.accent;
  const background = done ? colors.text : colors.card;
  const textColor = done ? colors.bg : colors.text;

  return (
    <View style={[styles.container, { left: x - DOT_RADIUS, top: y - DOT_RADIUS }]}>
      <View
        style={[
          styles.dot,
          {
            backgroundColor: background,
            borderColor: active || target ? accent : colors.border,
            shadowColor: accent,
            shadowOpacity: active || target ? 0.25 : 0.08,
            transform: [{ scale: active ? 1.08 : 1 }],
          },
        ]}
      >
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      </View>
      {target && <View style={[styles.ring, { borderColor: accent }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: DOT_SIZE,
    height: DOT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  label: {
    fontWeight: '700',
    fontSize: 16,
  },
  ring: {
    position: 'absolute',
    width: DOT_SIZE + 14,
    height: DOT_SIZE + 14,
    borderRadius: (DOT_SIZE + 14) / 2,
    borderWidth: 2,
    opacity: 0.7,
  },
});

