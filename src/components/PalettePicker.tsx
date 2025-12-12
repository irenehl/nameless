import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PaletteKey, ThemeColors } from '../types';
import { palettes } from '../theme/tokens';

type Props = {
  value: PaletteKey;
  colors: ThemeColors;
  onChange: (next: PaletteKey) => void;
};

const OPTIONS: { label: string; value: PaletteKey }[] = [
  { label: 'Pastel', value: 'pastel' },
  { label: 'Calm', value: 'calm' },
  { label: 'Ocean', value: 'ocean' },
  { label: 'Forest', value: 'forest' },
  { label: 'Sunset', value: 'sunset' },
  { label: 'Color Blind Safe', value: 'colorBlindSafe' },
];

export function PalettePicker({ value, colors, onChange }: Props) {
  return (
    <View style={styles.container}>
      {OPTIONS.map((option) => {
        const active = option.value === value;
        const palettePreview = palettes[option.value];
        
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: active ? colors.card : 'transparent',
                borderColor: active ? colors.accent : colors.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${option.label} palette`}
          >
            <View style={styles.preview}>
              {palettePreview.slice(0, 3).map((c, i) => (
                <View key={i} style={[styles.dot, { backgroundColor: c }]} />
              ))}
            </View>
            <Text style={[styles.label, { color: colors.text, fontWeight: active ? '700' : '400' }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    minWidth: '45%',
  },
  preview: {
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  label: {
    fontSize: 14,
  },
});




