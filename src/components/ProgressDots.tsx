import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemeColors } from '../types';

type Props = {
  total: number;
  active: number;
  colors: ThemeColors;
};

export function ProgressDots({ total, active, colors }: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length: total }).map((_, idx) => (
        <View
          key={idx}
          style={[
            styles.dot,
            {
              backgroundColor: idx <= active ? colors.text : colors.border,
              opacity: idx === active ? 1 : 0.6,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});





