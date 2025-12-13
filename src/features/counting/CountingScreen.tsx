import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { useCountingGame } from './useCountingGame';
import { NumberCircle } from './components/NumberCircle';
import { WaveTransition } from '../../components/WaveTransition';
import { BreathingInterlude } from './components/BreathingInterlude';
import { Settings, ThemeColors } from '../../types';
import { Button } from '../../components/Button';
import { pulse } from '../../services/haptics';
import { SettingsModal } from '../../components/SettingsModal';
import { DecorativeDots } from '../../components/DecorativeDots';
import { GameHeader } from '../../components/GameHeader';

type Props = {
  colors: ThemeColors;
  palette: readonly string[];
  settings: Settings;
  setSettings: (next: Settings | ((prev: Settings) => Settings)) => void;
  hydrated: boolean;
  onNavigateHome?: () => void;
};

export function CountingScreen({ colors, palette, settings, setSettings, hydrated, onNavigateHome }: Props) {
  const [fieldSize, setFieldSize] = useState<{ width: number; height: number } | null>(null);
  const { items, status, progress, start, handleTap, continueFromInterlude } = useCountingGame(fieldSize ?? undefined);
  const [errorId, setErrorId] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const hapticsEnabled = settings.haptics;
  const reduceMotion = settings.reduceMotion;

  useEffect(() => {
    if (fieldSize && status === 'intro') {
      start(fieldSize);
    }
  }, [fieldSize, start, status]);

  const bg = useMemo(() => palette[(progress.round - 1) % palette.length] + '1A', [palette, progress.round]);
  const instructionLabel = useMemo(() => {
    switch (progress.roundType) {
      case 'letters':
        return 'Tap in alphabetical order';
      case 'even':
        return 'Tap in even order';
      case 'odd':
        return 'Tap in odd order';
      case 'numbers':
      default:
        return 'Tap in numerical order';
    }
  }, [progress.roundType]);

  const onPressItem = (id: number, label: string) => {
    const result = handleTap(id, label);
    if (result.correct) pulse(hapticsEnabled);
    else setErrorId(id);
    setTimeout(() => setErrorId(null), 300);
  };

  const handleFieldLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout;
    setFieldSize((prev) => {
      if (prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1) return prev;
      return { width, height };
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.header}>
        <GameHeader
          colors={colors}
          title="Counting Calm"
          subtitle={instructionLabel}
          onBack={onNavigateHome}
          onSettings={() => setSettingsOpen(true)}
          rightSlot={
            <Text style={[styles.roundText, { color: colors.muted }]}>
              Round {progress.round}/{progress.totalRounds}
            </Text>
          }
        />
        <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.text,
                width: `${Math.min(1, progress.round / progress.totalRounds) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.field} onLayout={handleFieldLayout}>
        {items.map((item) => (
          <NumberCircle
            key={item.id}
            label={item.label}
            x={item.x}
            y={item.y}
            colors={colors}
            onPress={() => onPressItem(item.id, item.label)}
            done={item.done}
            reduceMotion={reduceMotion}
            showError={errorId === item.id}
          />
        ))}
      </View>

      {status === 'pause' && (
        <View style={[styles.transitionOverlay, { backgroundColor: colors.bg + 'E6' }]}>
          <WaveTransition colors={colors} />
        </View>
      )}

      <View style={styles.footer}>
        {status === 'playing' && (
          <Text style={{ color: colors.muted }}>
            Next: {progress.expected} / {progress.totalInRound}
          </Text>
        )}
        {status === 'intro' && (
          <View style={[styles.overlayCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <DecorativeDots colors={colors} palette={palette} reduceMotion={reduceMotion} style={styles.cardDots} />
            <Text style={[styles.overlayTitle, { color: colors.text }]}>Tap the sequence in order</Text>
            <Text style={[styles.overlayBody, { color: colors.muted }]}>
              Rounds can switch between numbers, letters, evens, and odds.
            </Text>
            <Button title="Start" onPress={() => start(fieldSize ?? undefined)} colors={colors} style={styles.startButton} />
          </View>
        )}
      </View>
      {status === 'done' && (
        <View style={styles.doneOverlay}>
          <DecorativeDots colors={colors} palette={palette} reduceMotion={reduceMotion} style={styles.dotsOverlay} />
          <View style={[styles.doneBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.doneTitle, { color: colors.text }]}>Hope you feel better</Text>
            <Text style={{ color: colors.muted }}>You finished all rounds. Want to go again?</Text>
            <Button title="Replay" onPress={() => start(fieldSize ?? undefined)} colors={colors} style={styles.restart} />
          </View>
        </View>
      )}
      {status === 'interlude' && (
        <BreathingInterlude
          colors={colors}
          palette={palette}
          reduceMotion={reduceMotion}
          hapticsEnabled={hapticsEnabled}
          onComplete={continueFromInterlude}
        />
      )}
      <SettingsModal
        visible={settingsOpen}
        colors={colors}
        settings={settings}
        setSettings={setSettings}
        hydrated={hydrated}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  roundText: {
    fontSize: 16,
  },
  instruction: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  progressTrack: {
    marginTop: 8,
    height: 8,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  settingsButton: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  field: {
    flex: 1,
  },
  footer: {
    minHeight: 70,
    justifyContent: 'center',
    gap: 8,
  },
  doneBox: {
    gap: 8,
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    width: '100%',
    maxWidth: 400,
  },
  doneOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 100,
  },
  dotsOverlay: {
    opacity: 0.5,
  },
  doneTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  restart: {
    alignSelf: 'flex-start',
  },
  overlayCard: {
    position: 'absolute',
    top: -20,
    left: 0,
    right: 0,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    gap: 10,
  },
  cardDots: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.4,
  },
  overlayTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  overlayBody: {
    fontSize: 14,
  },
  startButton: {
    marginTop: 4,
  },
  interludeOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  interludeCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    minWidth: '80%',
    gap: 8,
  },
  pulse: {
    letterSpacing: 4,
    fontWeight: '700',
  },
  transitionOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 40,
  },
  transitionText: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 8,
  },
  transitionSubtext: {
    fontSize: 16,
  },
});

