import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions } from 'react-native';
import { Bounds, CountingItem, RoundType, generateRoundTypes, labelForPosition, rounds, spawnItems } from './countingLogic';

export type { CountingItem } from './countingLogic';

type Status = 'intro' | 'playing' | 'pause' | 'interlude' | 'done';

const PAUSE_DURATION = 3000; // Calm transition time between rounds

export function useCountingGame(bounds?: Bounds) {
  const defaultBounds = bounds ?? Dimensions.get('window');
  const boundsRef = useRef<Bounds>(defaultBounds);
  const [roundTypes, setRoundTypes] = useState<RoundType[]>(() => generateRoundTypes(rounds.length));
  const [roundIndex, setRoundIndex] = useState(0);
  const [status, setStatus] = useState<Status>('intro');
  const initialType = roundTypes[0] ?? 'numbers';
  const [items, setItems] = useState<CountingItem[]>(() => spawnItems(rounds[0], initialType, boundsRef.current));
  const [expected, setExpected] = useState(1);
  const [segmentCount, setSegmentCount] = useState(0); // counts rounds in a segment of 4

  const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPauseTimer = () => {
    if (pauseTimer.current) clearTimeout(pauseTimer.current);
    pauseTimer.current = null;
  };

  useEffect(() => {
    if (bounds) boundsRef.current = bounds;
  }, [bounds]);

  // Never let a pending round transition fire after the screen unmounts.
  useEffect(() => clearPauseTimer, []);

  const totalRounds = rounds.length;

  const start = useCallback(
    (newBounds?: Bounds) => {
      if (newBounds) boundsRef.current = newBounds;
      const effectiveBounds = boundsRef.current ?? Dimensions.get('window');
      clearPauseTimer();
      const schedule = generateRoundTypes(totalRounds);
      setRoundTypes(schedule);
      setStatus('playing');
      setRoundIndex(0);
      setItems(spawnItems(rounds[0], schedule[0], effectiveBounds));
      setExpected(1);
      setSegmentCount(0);
    },
    [totalRounds]
  );

  const nextRound = useCallback(() => {
    const next = roundIndex + 1;
    if (next >= totalRounds) {
      setStatus('done');
      return;
    }
    const effectiveBounds = boundsRef.current ?? Dimensions.get('window');
    const nextSegment = segmentCount + 1;
    const nextType = roundTypes[next] ?? 'numbers';
    if (nextSegment >= 4) {
      setStatus('interlude');
      setSegmentCount(0);
      setRoundIndex(next);
    } else {
      setSegmentCount(nextSegment);
      setRoundIndex(next);
      setItems(spawnItems(rounds[next], nextType, effectiveBounds));
      setExpected(1);
      setStatus('playing');
    }
  }, [roundIndex, roundTypes, segmentCount, totalRounds]);

  const continueFromInterlude = useCallback(() => {
    const effectiveBounds = boundsRef.current ?? Dimensions.get('window');
    const nextType = roundTypes[roundIndex] ?? 'numbers';
    setItems(spawnItems(rounds[roundIndex], nextType, effectiveBounds));
    setExpected(1);
    setStatus('playing');
  }, [roundIndex, roundTypes]);

  const handleTap = useCallback(
    (id: number, label: string) => {
      if (status !== 'playing') return { correct: false, completed: false };
      const roundType = roundTypes[roundIndex] ?? 'numbers';
      const expectedLabel = labelForPosition(expected, roundType);
      if (label !== expectedLabel) {
        return { correct: false, completed: false };
      }
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: true } : i)));
      const nextExpected = expected + 1;
      if (nextExpected > items.length) {
        setStatus('pause');
        clearPauseTimer();
        pauseTimer.current = setTimeout(nextRound, PAUSE_DURATION);
        setExpected(1);
        return { correct: true, completed: true };
      }
      setExpected(nextExpected);
      return { correct: true, completed: false };
    },
    [expected, items.length, nextRound, roundIndex, roundTypes, status]
  );

  const progress = useMemo(
    () => ({
      round: roundIndex + 1,
      totalRounds,
      status,
      expected,
      totalInRound: items.length,
      roundType: roundTypes[roundIndex] ?? 'numbers',
    }),
    [expected, items.length, roundIndex, roundTypes, status, totalRounds]
  );

  return {
    items,
    status,
    progress,
    start,
    handleTap,
    continueFromInterlude,
  };
}

