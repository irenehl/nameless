import React, { useEffect } from 'react';
import { StyleSheet, Animated, Easing, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ThemeColors } from '../types';

type Props = {
  colors: ThemeColors;
  palette: readonly string[];
};

export function WaveTransition({ colors, palette }: Props) {
  const { width, height } = useWindowDimensions();
  const animatedValue1 = React.useRef(new Animated.Value(0)).current;
  const animatedValue2 = React.useRef(new Animated.Value(0)).current;
  const animatedValue3 = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Wave animations with slightly different speeds for parallax effect
    const createAnimation = (value: Animated.Value, duration: number) => {
      return Animated.loop(
        Animated.timing(value, {
          toValue: 1,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
    };

    const waves = Animated.parallel([
      createAnimation(animatedValue1, 12000),
      createAnimation(animatedValue2, 15000),
      createAnimation(animatedValue3, 18000),
    ]);
    waves.start();

    return () => waves.stop();
  }, [animatedValue1, animatedValue2, animatedValue3, fadeAnim]);

  const translateX1 = animatedValue1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -width],
  });

  const translateX2 = animatedValue2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -width * 1.5], 
  });

  const translateX3 = animatedValue3.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -width * 1.2],
  });

  // Base height for the waves (how high up the screen they go)
  const baseH = height * 0.4; // Start at 40% down (covering bottom 60%)

  // Construct looping paths
  // We draw 3 cycles of the wave to allow for smooth scrolling
  // Cycle width = width
  
  const makeWave = (yOffset: number, amplitude: number, phase: number) => {
    const y = baseH + yOffset;
    const amp = amplitude;
    
    // We'll use a cubic bezier for a smoother wave
    // Start at 0
    let d = `M 0 ${y}`;
    
    // Loop 3 times
    for (let i = 0; i < 3; i++) {
        const startX = i * width;
        // Control points
        const cp1x = startX + width * (0.25 + phase);
        const cp1y = y - amp;
        const cp2x = startX + width * (0.75 - phase);
        const cp2y = y + amp;
        const endX = startX + width;
        const endY = y;
        
        d += ` C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${endX} ${endY}`;
    }
    
    // Close the path at the bottom
    d += ` V ${height} H 0 Z`;
    return d;
  };

  const path1 = makeWave(0, 50, 0.05);
  const path2 = makeWave(30, 40, -0.05);
  const path3 = makeWave(60, 30, 0);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Optional: Add a subtle full-screen gradient or overlay if desired, 
          but we'll stick to the waves for now as the parent has an overlay. 
      */}
      
      {/* Wave 1 (Back) */}
      <Animated.View style={[styles.waveLayer, { transform: [{ translateX: translateX1 }] }]}>
        <Svg width={width * 3} height={height} viewBox={`0 0 ${width * 3} ${height}`}>
           <Path d={path1} fill={palette[0] ?? colors.accent} opacity={0.15} />
        </Svg>
      </Animated.View>

      {/* Wave 2 (Middle) */}
      <Animated.View style={[styles.waveLayer, { transform: [{ translateX: translateX2 }] }]}>
        <Svg width={width * 3} height={height} viewBox={`0 0 ${width * 3} ${height}`}>
           <Path d={path2} fill={colors.accent} opacity={0.2} />
        </Svg>
      </Animated.View>

      {/* Wave 3 (Front) */}
      <Animated.View style={[styles.waveLayer, { transform: [{ translateX: translateX3 }] }]}>
        <Svg width={width * 3} height={height} viewBox={`0 0 ${width * 3} ${height}`}>
           <Path d={path3} fill={colors.text} opacity={0.1} />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    zIndex: 50,
    backgroundColor: 'transparent', 
  },
  waveLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '300%', // 3x width for the loop
    height: '100%',
  },
});
