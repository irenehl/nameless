import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConnectPattern, ConnectStatus } from '../../types';
import { getRandomPatterns, PATTERNS_PER_SESSION } from './patterns';

export type Connection = { from: number; to: number };

type Progress = {
  patternIndex: number;
  totalPatterns: number;
  step: number;
  totalDots: number;
};

const PAUSE_DURATION = 3000; // Calm transition time between patterns

export function useConnectDots() {
  const [sessionPatterns, setSessionPatterns] = useState<ConnectPattern[]>(() => getRandomPatterns(PATTERNS_PER_SESSION));
  const [patternIndex, setPatternIndex] = useState(0);
  const [status, setStatus] = useState<ConnectStatus>('intro');
  const [step, setStep] = useState(1);
  const [completed, setCompleted] = useState<Connection[]>([]);
  const [segmentCount, setSegmentCount] = useState(0);
  const interludeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentPattern = useMemo<ConnectPattern>(() => sessionPatterns[patternIndex], [sessionPatterns, patternIndex]);
  const totalPatterns = sessionPatterns.length;

  useEffect(() => {
    return () => {
      if (interludeTimer.current) clearTimeout(interludeTimer.current);
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
    };
  }, []);

  const start = useCallback(() => {
    setStatus('drawing');
    setStep(1);
    setCompleted([]);
  }, []);

  const restartAll = useCallback(() => {
    if (interludeTimer.current) clearTimeout(interludeTimer.current);
    setSessionPatterns(getRandomPatterns(PATTERNS_PER_SESSION));
    setPatternIndex(0);
    setSegmentCount(0);
    setStatus('drawing');
    setStep(1);
    setCompleted([]);
  }, []);

  const advanceToNextPattern = useCallback(() => {
    const nextIndex = patternIndex + 1;
    if (nextIndex >= totalPatterns) {
      setStatus('done');
      return;
    }

    const nextSegment = segmentCount + 1;
    setPatternIndex(nextIndex);
    setCompleted([]);
    setStep(1);

    if (nextSegment >= 3) {
      setSegmentCount(0);
      setStatus('interlude');
    } else {
      setSegmentCount(nextSegment);
      setStatus('drawing');
    }
  }, [patternIndex, segmentCount, totalPatterns]);

  const handleConnection = useCallback(
    (fromId: number, toId: number) => {
      if (status !== 'drawing') return { correct: false, completed: false };
      const expectedStart = step;
      const expectedEnd = step + 1;
      if (fromId !== expectedStart || toId !== expectedEnd) {
        return { correct: false, completed: false };
      }

      setCompleted((prev) => [...prev, { from: fromId, to: toId }]);

      if (expectedEnd >= currentPattern.dots.length) {
        setStep(expectedEnd);
        setStatus('pause');
        // Auto-transition to next pattern after a calm pause
        if (pauseTimer.current) clearTimeout(pauseTimer.current);
        pauseTimer.current = setTimeout(() => {
          advanceToNextPattern();
        }, PAUSE_DURATION);
        return { correct: true, completed: true };
      }

      setStep(expectedEnd);
      return { correct: true, completed: false };
    },
    [advanceToNextPattern, currentPattern.dots.length, status, step]
  );

  const continueFromInterlude = useCallback(() => {
    setStatus('drawing');
  }, []);

  const progress = useMemo<Progress>(
    () => ({
      patternIndex,
      totalPatterns,
      step,
      totalDots: currentPattern.dots.length,
    }),
    [currentPattern.dots.length, patternIndex, step, totalPatterns]
  );

  return {
    pattern: currentPattern,
    status,
    progress,
    connections: completed,
    start,
    restartAll,
    handleConnection,
    continueFromInterlude,
  };
}

