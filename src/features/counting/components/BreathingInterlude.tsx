import * as React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { ThemeColors } from '../../../types';
import { pulse } from '../../../services/haptics';

type Props = {
  colors: ThemeColors;
  palette: readonly string[];
  reduceMotion: boolean;
  hapticsEnabled: boolean;
};

const INHALE_SEC = 4;
const HOLD_SEC = 4;
const EXHALE_SEC = 4;
// Lottie animation details
const ANIM_FPS = 30;
const INHALE_FRAMES = 79;
const EXHALE_FRAMES = 150 - 79; // 71 frames

type Phase = 'inhale' | 'hold' | 'exhale';

export function BreathingInterlude({ colors, palette, reduceMotion, hapticsEnabled }: Props) {
  const [countdown, setCountdown] = React.useState(INHALE_SEC);
  const [phase, setPhase] = React.useState<Phase>('inhale');
  const lottieRef = React.useRef<LottieView>(null);
  const [speed, setSpeed] = React.useState(1);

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

      while (active) {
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

        if (!active) break;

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

        if (!active) break;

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
      }
    };

    runCycle();

    return () => {
      active = false;
    };
  }, [exhaleSpeed, hapticsEnabled, inhaleSpeed, reduceMotion]);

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

  return (
    <View style={[styles.container, { backgroundColor: colors.bg + 'F2' }]}>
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
      
      <Text style={[styles.phaseLabel, { color: colors.text }]}>
        {phase === 'inhale' ? 'Breathe In' : phase === 'hold' ? 'Hold' : 'Breathe Out'}
      </Text>
      
      <Text style={[styles.caption, { color: colors.muted }]}>
        Follow the animation
      </Text>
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
});
