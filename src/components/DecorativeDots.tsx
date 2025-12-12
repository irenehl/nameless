import React, { useEffect, useMemo } from 'react';
import { Animated, Easing, StyleSheet, View, ViewStyle } from 'react-native';
import { ThemeColors } from '../types';

type Props = {
  colors: ThemeColors;
  palette: readonly string[];
  reduceMotion: boolean;
  count?: number;
  style?: ViewStyle;
};

type DotConfig = {
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
  float: number;
};

export function DecorativeDots({ colors, palette, reduceMotion, count = 12, style }: Props) {
  const configs = useMemo<DotConfig[]>(() => {
    return Array.from({ length: count }).map((_, idx) => {
      const color = palette[idx % palette.length] ?? colors.accent;
      return {
        x: Math.random() * 90 + 5, // percent
        y: Math.random() * 90 + 5,
        size: 6 + Math.random() * 10,
        color,
        delay: Math.random() * 1200,
        float: (Math.random() - 0.5) * 12,
      };
    });
  }, [count, palette, colors.accent]);

  const scaleValues = useMemo(() => configs.map(() => new Animated.Value(1)), [configs]);
  const opacityValues = useMemo(() => configs.map(() => new Animated.Value(0.6)), [configs]);
  const driftValues = useMemo(() => configs.map(() => new Animated.Value(0)), [configs]);

  useEffect(() => {
    if (reduceMotion) return;

    const loops: Animated.CompositeAnimation[] = [];

    configs.forEach((config, idx) => {
      loops.push(
        Animated.loop(
          Animated.sequence([
            Animated.timing(scaleValues[idx], {
              toValue: 1.12,
              duration: 2200 + config.delay,
              useNativeDriver: true,
              easing: Easing.inOut(Easing.ease),
            }),
            Animated.timing(scaleValues[idx], {
              toValue: 1,
              duration: 2200 + config.delay,
              useNativeDriver: true,
              easing: Easing.inOut(Easing.ease),
            }),
          ])
        )
      );

      loops.push(
        Animated.loop(
          Animated.sequence([
            Animated.timing(opacityValues[idx], {
              toValue: 0.85,
              duration: 1800 + config.delay,
              useNativeDriver: true,
              easing: Easing.inOut(Easing.ease),
            }),
            Animated.timing(opacityValues[idx], {
              toValue: 0.4,
              duration: 1800 + config.delay,
              useNativeDriver: true,
              easing: Easing.inOut(Easing.ease),
            }),
          ])
        )
      );

      loops.push(
        Animated.loop(
          Animated.sequence([
            Animated.timing(driftValues[idx], {
              toValue: config.float,
              duration: 2600 + config.delay,
              useNativeDriver: true,
              easing: Easing.inOut(Easing.ease),
            }),
            Animated.timing(driftValues[idx], {
              toValue: -config.float,
              duration: 2600 + config.delay,
              useNativeDriver: true,
              easing: Easing.inOut(Easing.ease),
            }),
          ])
        )
      );
    });

    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [configs, driftValues, opacityValues, reduceMotion, scaleValues]);

  return (
    <View pointerEvents="none" style={[styles.overlay, style]}>
      {configs.map((config, idx) => (
        <Animated.View
          key={`${config.color}-${idx}`}
          style={[
            styles.dot,
            {
              backgroundColor: config.color,
              width: config.size,
              height: config.size,
              borderRadius: config.size / 2,
              left: `${config.x}%`,
              top: `${config.y}%`,
              opacity: reduceMotion ? 0.45 : opacityValues[idx],
              transform: reduceMotion
                ? []
                : [{ translateX: driftValues[idx] }, { translateY: driftValues[idx] }, { scale: scaleValues[idx] }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  dot: {
    position: 'absolute',
  },
});





