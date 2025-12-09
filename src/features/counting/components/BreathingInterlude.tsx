import * as React from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { ThemeColors } from '../../../types';
import { pulse } from '../../../services/haptics';

type Props = {
  colors: ThemeColors;
  palette: readonly string[];
  reduceMotion: boolean;
  hapticsEnabled: boolean;
};

const INHALE_MS = 3000;
const EXHALE_MS = 3000;

export function BreathingInterlude({ colors, palette, reduceMotion, hapticsEnabled }: Props) {
  const [phase, setPhase] = React.useState<'Breathe In' | 'Breathe Out'>('Breathe In');
  const circle = React.useRef(new Animated.Value(1)).current;
  const secondary = React.useRef(new Animated.Value(0)).current;

  const accent = React.useMemo(() => palette[0] ?? colors.text, [palette, colors.text]);

  React.useEffect(() => {
    let active = true;
    const run = async () => {
      while (active) {
        setPhase('Breathe In');
        pulse(hapticsEnabled);
        if (!reduceMotion) {
          Animated.parallel([
            Animated.timing(circle, {
              toValue: 1.08,
              duration: INHALE_MS,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(secondary, {
              toValue: 1,
              duration: INHALE_MS,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
          ]).start();
        }
        await new Promise((res) => setTimeout(res, INHALE_MS));

        setPhase('Breathe Out');
        pulse(hapticsEnabled);
        if (!reduceMotion) {
          Animated.parallel([
            Animated.timing(circle, {
              toValue: 0.92,
              duration: EXHALE_MS,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(secondary, {
              toValue: 0,
              duration: EXHALE_MS,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ]).start();
        }
        await new Promise((res) => setTimeout(res, EXHALE_MS));
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [circle, secondary, reduceMotion, hapticsEnabled]);

  const ringScale = secondary.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.2],
  });

  const ringOpacity = secondary.interpolate({
    inputRange: [0, 1],
    outputRange: [0.08, 0.25],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.bg + 'D8' }]}>
      <Text style={[styles.title, { color: colors.text }]}>Breathing pause</Text>
      {!reduceMotion && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ring,
            {
              backgroundColor: accent,
              opacity: ringOpacity,
              transform: [{ scale: ringScale }],
            },
          ]}
        />
      )}
      <Animated.View
        style={[
          styles.circle,
          {
            backgroundColor: accent,
            transform: reduceMotion ? undefined : [{ scale: circle }],
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.phase, { color: colors.bg }]}>{phase}</Text>
        <Text style={[styles.caption, { color: colors.bg + 'CC' }]}>Inhale {INHALE_MS / 1000}s · Exhale {EXHALE_MS / 1000}s</Text>
      </Animated.View>
      {reduceMotion && <Text style={{ color: colors.muted, marginTop: 12 }}>Follow the text cues</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  circle: {
    width: 240,
    height: 240,
    borderRadius: 120,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  ring: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  phase: {
    fontSize: 22,
    fontWeight: '800',
  },
  caption: {
    marginTop: 6,
    fontSize: 14,
  },
});

