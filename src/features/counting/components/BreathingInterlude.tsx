import * as React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { ThemeColors } from '../../../types';
import { pulse } from '../../../services/haptics';

type Props = {
  colors: ThemeColors;
  palette: readonly string[];
  reduceMotion: boolean;
  hapticsEnabled: boolean;
  onComplete?: () => void;
};

const INHALE_SEC = 4;
const HOLD_SEC = 4;
const EXHALE_SEC = 4;
const TRANSITION_SEC = 2; // Time to show "continuing..." before transitioning
// Lottie animation details
const ANIM_FPS = 30;
const INHALE_FRAMES = 79;
const EXHALE_FRAMES = 150 - 79; // 71 frames

type Phase = 'inhale' | 'hold' | 'exhale' | 'transition';

export function BreathingInterlude({ colors, palette, reduceMotion, hapticsEnabled, onComplete }: Props) {
  const [countdown, setCountdown] = React.useState(INHALE_SEC);
  const [phase, setPhase] = React.useState<Phase>('inhale');
  const lottieRef = React.useRef<LottieView>(null);
  const [speed, setSpeed] = React.useState(1);
  const fadeAnim = React.useRef(new Animated.Value(1)).current;
  const transitionFade = React.useRef(new Animated.Value(0)).current;

  // Calculate speeds to match desired duration
  // Duration = Frames / (FPS * Speed)  =>  Speed = Frames / (FPS * Duration)
  const inhaleSpeed = INHALE_FRAMES / (ANIM_FPS * INHALE_SEC);
  const exhaleSpeed = EXHALE_FRAMES / (ANIM_FPS * EXHALE_SEC);

  const accent = palette[0] ?? colors.accent;

  React.useEffect(() => {
    let active = true;

    const runCycle = async () => {
      // Small delay to ensure Lottie is ready
      await new Promise((r) => setTimeout(r, 100));
      if (!active) return;

      // --- INHALE ---
      setPhase('inhale');
      if (hapticsEnabled) pulse(true);
      if (!reduceMotion) {
        setSpeed(inhaleSpeed);
        lottieRef.current?.play(0, 79);
      }

      // Countdown for Inhale
      for (let i = 1; i <= INHALE_SEC; i++) {
        if (!active) break;
        setCountdown(i);
        await new Promise((r) => setTimeout(r, 1000));
      }

      if (!active) return;

      // --- HOLD ---
      setPhase('hold');
      if (hapticsEnabled) pulse(true);
      // Freeze animation at frame 79 (fully expanded)
      if (!reduceMotion) {
        lottieRef.current?.pause();
      }

      // Countdown for Hold
      for (let i = 1; i <= HOLD_SEC; i++) {
        if (!active) break;
        setCountdown(i);
        await new Promise((r) => setTimeout(r, 1000));
      }

      if (!active) return;

      // --- EXHALE ---
      setPhase('exhale');
      if (hapticsEnabled) pulse(true);
      if (!reduceMotion) {
        setSpeed(exhaleSpeed);
        lottieRef.current?.play(79, 150);
      }

      // Countdown for Exhale
      for (let i = 1; i <= EXHALE_SEC; i++) {
        if (!active) break;
        setCountdown(i);
        await new Promise((r) => setTimeout(r, 1000));
      }

      if (!active) return;

      // --- TRANSITION ---
      setPhase('transition');
      
      // Fade out the breathing animation and fade in the transition message
      if (!reduceMotion) {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(transitionFade, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        fadeAnim.setValue(0);
        transitionFade.setValue(1);
      }

      // Wait for transition period
      await new Promise((r) => setTimeout(r, TRANSITION_SEC * 1000));

      if (!active) return;

      // Signal completion
      onComplete?.();
    };

    runCycle();

    return () => {
      active = false;
    };
  }, [exhaleSpeed, fadeAnim, hapticsEnabled, inhaleSpeed, onComplete, reduceMotion, transitionFade]);

  // Color filters to theme the Lottie animation
  const colorFilters = React.useMemo(() => {
    return [
      // Theme the text "Breathe in" / "Breathe out"
      {
        keypath: "Breathe in.**.Fill 1",
        color: colors.text,
      },
      {
        keypath: "Breathe out.**.Fill 1",
        color: colors.text,
      },
      // Theme the blue shapes
      {
        keypath: "Shape Layer - SVG.**.Fill 1",
        color: accent,
      },
      {
        keypath: "Shape Layer - SVG 1.**.Fill 1",
        color: accent,
      },
      {
        keypath: "Shape Layer - SVG 2.**.Fill 1",
        color: accent,
      },
    ];
  }, [colors.text, accent]);

  const phaseLabel = React.useMemo(() => {
    switch (phase) {
      case 'inhale':
        return 'Breathe In';
      case 'hold':
        return 'Hold';
      case 'exhale':
        return 'Breathe Out';
      case 'transition':
        return '';
      default:
        return '';
    }
  }, [phase]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg + 'F2' }]}>
      {/* Breathing animation content */}
      <Animated.View style={[styles.breathingContent, { opacity: fadeAnim }]}>
        <View style={styles.animContainer}>
          {!reduceMotion ? (
            <LottieView
              ref={lottieRef}
              source={require('../../../../assets/Breathe.json')}
              style={styles.lottie}
              speed={speed}
              colorFilters={colorFilters}
              autoPlay={false}
              loop={false}
            />
          ) : (
            <Text style={[styles.staticText, { color: colors.text }]}>Breathe...</Text>
          )}
        </View>

        <Text style={[styles.count, { color: colors.text }]}>{countdown}</Text>
        
        <Text style={[styles.phaseLabel, { color: colors.text }]}>{phaseLabel}</Text>
        
        <Text style={[styles.caption, { color: colors.muted }]}>
          Follow the animation
        </Text>
      </Animated.View>

      {/* Transition content */}
      <Animated.View 
        style={[
          styles.transitionContent, 
          { opacity: transitionFade },
          phase !== 'transition' && styles.hidden,
        ]}
        pointerEvents={phase === 'transition' ? 'auto' : 'none'}
      >
        <Text style={[styles.transitionTitle, { color: colors.text }]}>
          Well done
        </Text>
        <Text style={[styles.transitionSubtitle, { color: colors.muted }]}>
          Continuing...
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    zIndex: 50,
  },
  breathingContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  animContainer: {
    width: 300,
    height: 400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottie: {
    width: '100%',
    height: '100%',
  },
  staticText: {
    fontSize: 32,
    fontWeight: '700',
  },
  count: {
    marginTop: -40, // Pull up to overlap slightly or sit just below
    fontSize: 48,
    fontWeight: '300',
    fontVariant: ['tabular-nums'],
    zIndex: 60,
  },
  phaseLabel: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '600',
  },
  caption: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
    opacity: 0.8,
  },
  transitionContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transitionTitle: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 8,
  },
  transitionSubtitle: {
    fontSize: 18,
    fontWeight: '400',
  },
  hidden: {
    position: 'absolute',
  },
});
