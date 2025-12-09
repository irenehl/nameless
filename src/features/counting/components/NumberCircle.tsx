import * as React from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemeColors } from '../../../types';

type Props = {
  label: string;
  x: number; // percentage
  y: number; // percentage
  colors: ThemeColors;
  onPress: () => void;
  done: boolean;
  reduceMotion: boolean;
  showError: boolean;
};

export function NumberCircle({ label, x, y, colors, onPress, done, reduceMotion, showError }: Props) {
  const scale = React.useRef(new Animated.Value(1)).current;
  const ripple = React.useRef(new Animated.Value(0)).current;
  const shake = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (done) {
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.08, duration: 140, easing: Easing.out(Easing.ease), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.64, duration: 200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]).start();
      Animated.timing(ripple, { toValue: 1, duration: 360, easing: Easing.out(Easing.ease), useNativeDriver: true }).start(() =>
        ripple.setValue(0)
      );
    } else {
      Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }).start();
    }
  }, [done, ripple, scale]);

  React.useEffect(() => {
    if (showError && !reduceMotion) {
      const seq = Animated.sequence([
        Animated.timing(shake, { toValue: 1, duration: 40, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 80, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]);
      seq.start();
    } else {
      shake.setValue(0);
    }
  }, [reduceMotion, shake, showError]);

  const rippleOpacity = ripple.interpolate({
    inputRange: [0, 1],
    outputRange: [0.25, 0],
  });

  const rippleScale = ripple.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1.4],
  });

  const shakeOffset = shake.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-6, 0, 6],
  });

  return (
    <Pressable onPress={onPress} style={[styles.wrap, { left: `${x}%`, top: `${y}%` }]} accessibilityLabel={`Number ${label}`}>
      <View style={styles.inner}>
        {!reduceMotion && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.ripple,
              {
                backgroundColor: colors.text,
                transform: [{ scale: rippleScale }],
                opacity: rippleOpacity,
              },
            ]}
          />
        )}
        <Animated.View
          style={[
            styles.circle,
            {
              backgroundColor: done ? colors.text : colors.card,
              borderColor: showError ? '#E15759' : colors.border,
              transform: [{ scale }, { translateX: shakeOffset }],
            },
          ]}
        >
          <Text style={[styles.label, { color: done ? colors.bg : colors.text }]}>{label}</Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    width: 76,
    height: 76,
    marginLeft: -38,
    marginTop: -38,
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  label: {
    fontWeight: '700',
    fontSize: 18,
  },
  ripple: {
    position: 'absolute',
    borderRadius: 999,
    width: 80,
    height: 80,
  },
});

