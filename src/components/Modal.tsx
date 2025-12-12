import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemeColors } from '../types';

type Props = {
  visible: boolean;
  colors: ThemeColors;
  children: React.ReactNode;
};

export function Modal({ visible, colors, children }: Props) {
  if (!visible) return null;
  return (
    <View style={styles.overlay}>
      <View style={[styles.content, { backgroundColor: colors.card, borderColor: colors.border }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  content: {
    width: '100%',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
});





