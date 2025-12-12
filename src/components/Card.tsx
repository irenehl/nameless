import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { ThemeColors } from '../types';

type Props = ViewProps & { colors: ThemeColors };

export function Card({ colors, style, ...rest }: Props) {
  return <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
});





