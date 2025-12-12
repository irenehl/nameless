import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemeColors, ThemeSetting } from '../types';

type Props = {
  value: ThemeSetting;
  colors: ThemeColors;
  onChange: (next: ThemeSetting) => void;
};

const OPTIONS: { label: string; value: ThemeSetting }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function ThemePicker({ value, colors, onChange }: Props) {
  return (
    <View style={[styles.group, { borderColor: colors.border, backgroundColor: colors.card }]}>
      {OPTIONS.map((option, idx) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segment,
              {
                backgroundColor: active ? colors.text : 'transparent',
                borderColor: colors.border,
                opacity: pressed ? 0.9 : 1,
              },
              idx === 0 && styles.first,
              idx === OPTIONS.length - 1 && styles.last,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${option.label} theme`}
          >
            <Text style={[styles.label, { color: active ? colors.bg : colors.text }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 999,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRightWidth: 1,
  },
  first: {
    borderTopLeftRadius: 999,
    borderBottomLeftRadius: 999,
  },
  last: {
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
    borderRightWidth: 0,
  },
  label: {
    fontWeight: '600',
  },
});





