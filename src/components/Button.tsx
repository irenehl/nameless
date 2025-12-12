import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle, StyleProp } from 'react-native';
import { ThemeColors } from '../types';

type Props = {
  title: string;
  onPress: () => void;
  colors: ThemeColors;
  variant?: 'primary' | 'ghost';
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, colors, variant = 'primary', style }: Props) {
  const isGhost = variant === 'ghost';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: isGhost ? 'transparent' : colors.text,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.label, { color: isGhost ? colors.text : colors.bg }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  label: {
    fontWeight: '600',
  },
});





