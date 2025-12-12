import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemeColors } from '../types';

type Props = {
  label: string;
  value: boolean;
  colors: ThemeColors;
  onToggle: () => void;
};

export function ToggleRow({ label, value, colors, onToggle }: Props) {
  const knobOffset = value ? 20 : 0;
  return (
    <Pressable onPress={onToggle} style={styles.row} accessibilityRole="switch" accessibilityState={{ checked: value }}>
      <Text style={{ color: colors.text }}>{label}</Text>
      <View style={[styles.toggle, { backgroundColor: value ? colors.text : colors.border }]}>
        <View style={[styles.knob, { backgroundColor: colors.bg, marginLeft: knobOffset }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 999,
    paddingHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  knob: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});


