import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { DecorativeDots } from '../../components/DecorativeDots';
import { GameHeader } from '../../components/GameHeader';
import { ProgressDots } from '../../components/ProgressDots';
import { SettingsModal } from '../../components/SettingsModal';
import { pulse } from '../../services/haptics';
import { BreathingInterlude } from '../counting/components/BreathingInterlude';
import { WaveTransition } from '../../components/WaveTransition';
import { Dot, DOT_RADIUS } from './components/Dot';
import { DotCanvas } from './components/DotCanvas';
import { PatternPreview } from './components/PatternPreview';
import { useConnectDots } from './useConnectDots';
import { Settings, ThemeColors } from '../../types';

type Props = {
  colors: ThemeColors;
  palette: readonly string[];
  settings: Settings;
  setSettings: (next: Settings | ((prev: Settings) => Settings)) => void;
  hydrated: boolean;
  onNavigateHome?: () => void;
};

type FieldSize = { width: number; height: number };

export function ConnectDotsScreen({ colors, palette, settings, setSettings, hydrated, onNavigateHome }: Props) {
  const { pattern, status, progress, connections, start, restartAll, handleConnection, continueFromInterlude } = useConnectDots();
  const [fieldSize, setFieldSize] = useState<FieldSize | null>(null);
  const [fieldOrigin, setFieldOrigin] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [activeLine, setActiveLine] = useState<{ from: { x: number; y: number }; to: { x: number; y: number } } | null>(null);
  const [dragStartId, setDragStartId] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const hapticsEnabled = settings.haptics;
  const reduceMotion = settings.reduceMotion;
  const fieldRef = useRef<View | null>(null);

  const layoutDots = useMemo(() => {
    if (!fieldSize) return [];
    return pattern.dots.map((dot) => ({
      ...dot,
      x: dot.x * fieldSize.width,
      y: dot.y * fieldSize.height,
    }));
  }, [fieldSize, pattern.dots]);

  const completedIds = useMemo(() => {
    const set = new Set<number>();
    connections.forEach((c) => {
      set.add(c.from);
      set.add(c.to);
    });
    return set;
  }, [connections]);

  const startDot = useMemo(() => layoutDots.find((d) => d.id === progress.step), [layoutDots, progress.step]);
  const targetDot = useMemo(() => layoutDots.find((d) => d.id === progress.step + 1), [layoutDots, progress.step]);

  const isDrawing = status === 'drawing';
  const nextText =
    status === 'pause' || status === 'done'
      ? 'Pattern complete'
      : `Next: ${progress.step} → ${Math.min(progress.totalDots, progress.step + 1)}`;

  useEffect(() => {
    setActiveLine(null);
    setDragStartId(null);
  }, [pattern.id]);

  const findExpectedDot = useCallback(
    (id: number | null, x: number, y: number) => {
      if (!id) return null;
      const dot = layoutDots.find((d) => d.id === id);
      if (!dot) return null;
      const dx = dot.x - x;
      const dy = dot.y - y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance <= DOT_RADIUS + 14) return dot;
      return null;
    },
    [layoutDots]
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: (evt) => {
          if (!isDrawing || !startDot) return false;
          const { pageX, pageY, locationX, locationY } = evt.nativeEvent;
          const localX = fieldOrigin ? pageX - fieldOrigin.x : locationX;
          const localY = fieldOrigin ? pageY - fieldOrigin.y : locationY;
          return !!findExpectedDot(progress.step, localX, localY);
        },
        onStartShouldSetPanResponderCapture: () => false,
        onMoveShouldSetPanResponder: () => false,
        onPanResponderGrant: (evt) => {
          if (!isDrawing || !startDot) return;
          const { pageX, pageY, locationX, locationY } = evt.nativeEvent;
          const localX = fieldOrigin ? pageX - fieldOrigin.x : locationX;
          const localY = fieldOrigin ? pageY - fieldOrigin.y : locationY;
          const hit = findExpectedDot(progress.step, localX, localY);
          if (!hit) return;
          setDragStartId(hit.id);
          setActiveLine({ from: { x: hit.x, y: hit.y }, to: { x: hit.x, y: hit.y } });
        },
        onPanResponderMove: (evt) => {
          if (!dragStartId || !isDrawing) return;
          const { pageX, pageY, locationX, locationY } = evt.nativeEvent;
          const localX = fieldOrigin ? pageX - fieldOrigin.x : locationX;
          const localY = fieldOrigin ? pageY - fieldOrigin.y : locationY;
          setActiveLine((prev) => {
            if (!prev) return null;
            return { ...prev, to: { x: localX, y: localY } };
          });
        },
        onPanResponderRelease: (evt) => {
          if (!dragStartId || !isDrawing) {
            setActiveLine(null);
            setDragStartId(null);
            return;
          }
          const { pageX, pageY, locationX, locationY } = evt.nativeEvent;
          const localX = fieldOrigin ? pageX - fieldOrigin.x : locationX;
          const localY = fieldOrigin ? pageY - fieldOrigin.y : locationY;
          const expectedTarget = findExpectedDot(progress.step + 1, localX, localY);
          if (expectedTarget) {
            const result = handleConnection(dragStartId, expectedTarget.id);
            if (result.correct) {
              pulse(hapticsEnabled);
              if (!result.completed) {
                const nextStart = layoutDots.find((d) => d.id === expectedTarget.id);
                setActiveLine(nextStart ? { from: { x: nextStart.x, y: nextStart.y }, to: { x: nextStart.x, y: nextStart.y } } : null);
              } else {
                setActiveLine(null);
              }
            } else {
              setActiveLine(null);
            }
          } else {
            setActiveLine(null);
          }
          setDragStartId(null);
        },
        onPanResponderTerminate: () => {
          setActiveLine(null);
          setDragStartId(null);
        },
      }),
    [dragStartId, findExpectedDot, handleConnection, hapticsEnabled, isDrawing, layoutDots, progress.step, startDot]
  );

  const handleLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout;
    setFieldSize((prev) => {
      if (prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1) return prev;
      return { width, height };
    });

    // Capture absolute position for coordinate normalization
    fieldRef.current?.measureInWindow((x, y, w, h) => {
      setFieldOrigin({ x, y, width: w, height: h });
    });
  };

  useEffect(() => {
    if (!layoutDots.length) return;
    const first = layoutDots[0];
  }, [fieldSize?.height, fieldSize?.width, layoutDots]);

  const subtitle = isDrawing ? 'Drag from number to number and breathe with the lines.' : 'Take a breath, then connect the next pattern.';

  return (
    <View style={[styles.container, { backgroundColor: `${palette[0] ?? colors.accent}1A` }]}>
      <GameHeader
        colors={colors}
        title="Connect the Dots"
        subtitle={subtitle}
        onBack={onNavigateHome}
        onSettings={() => setSettingsOpen(true)}
        rightSlot={
          <View style={styles.headerRight}>
            <Text style={[styles.progressLabel, { color: colors.muted }]}>
              Pattern {progress.patternIndex + 1}/{progress.totalPatterns}
            </Text>
            <ProgressDots total={progress.totalPatterns} active={progress.patternIndex} colors={colors} />
          </View>
        }
      />

      <View style={[styles.patternCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.patternInfo}>
          <Text style={[styles.patternTitle, { color: colors.text }]}>{pattern.name}</Text>
          <Text style={[styles.patternDesc, { color: colors.muted }]} numberOfLines={2}>{pattern.description}</Text>
          <Text style={[styles.hint, { color: colors.text }]}>{nextText}</Text>
        </View>
        <PatternPreview pattern={pattern} size={80} colors={colors} palette={palette} />
      </View>

      <View
        ref={fieldRef}
        style={[styles.field, { borderColor: colors.border }]}
        onLayout={handleLayout}
        {...panResponder.panHandlers}
      >
        <DecorativeDots colors={colors} palette={palette} reduceMotion={reduceMotion} style={styles.dotsBg} />
        {fieldSize && (
          <DotCanvas
            width={fieldSize.width}
            height={fieldSize.height}
            dots={layoutDots}
            connections={connections}
            activeLine={activeLine}
            colors={colors}
            palette={palette}
          />
        )}

        {layoutDots.map((dot) => (
          <Dot
            key={dot.id}
            x={dot.x}
            y={dot.y}
            label={dot.label}
            colors={colors}
            palette={palette}
            done={completedIds.has(dot.id)}
            active={dragStartId === dot.id}
            target={targetDot?.id === dot.id}
          />
        ))}

        {status === 'intro' && (
          <View style={[styles.overlayCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <DecorativeDots colors={colors} palette={palette} reduceMotion={reduceMotion} style={styles.overlayDots} />
            <Text style={[styles.overlayTitle, { color: colors.text }]}>Connect in order</Text>
            <Text style={[styles.overlayBody, { color: colors.muted }]}>
              Drag from 1 to 2, follow the numbers, and let the pattern unfold.
            </Text>
            <Button title="Start" onPress={start} colors={colors} />
          </View>
        )}

        {status === 'pause' && (
          <View style={[styles.transitionOverlay, { backgroundColor: colors.bg + 'E6' }]}>
            <WaveTransition colors={colors} />
          </View>
        )}

        {status === 'done' && (
          <View style={[styles.overlayCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.overlayTitle, { color: colors.text }]}>Hope you feel calmer</Text>
            <Text style={[styles.overlayBody, { color: colors.muted }]}>You finished all patterns. Want to draw again?</Text>
            <Button title="Restart" onPress={restartAll} colors={colors} />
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
      </View>

      <View style={styles.footer}>
        <Text style={{ color: colors.muted }}>
          Tip: Start at {progress.step} and glide gently to {Math.min(progress.totalDots, progress.step + 1)}.
        </Text>
      </View>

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
  headerRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  progressLabel: {
    fontWeight: '600',
  },
  patternCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
    gap: 10,
  },
  patternInfo: {
    flex: 1,
  },
  patternTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  patternDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  hint: {
    marginTop: 4,
    fontWeight: '700',
    fontSize: 13,
  },
  field: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'transparent',
    position: 'relative',
  },
  dotsBg: {
    opacity: 0.4,
  },
  overlayCard: {
    position: 'absolute',
    top: '30%',
    left: '8%',
    right: '8%',
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    gap: 10,
    zIndex: 50,
  },
  overlayDots: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35,
  },
  overlayTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  overlayBody: {
    fontSize: 14,
  },
  footer: {
    paddingVertical: 12,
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

