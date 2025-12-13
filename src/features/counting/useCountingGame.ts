import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions } from 'react-native';

export type CountingItem = {
  id: number;
  label: string;
  x: number; // percentage
  y: number; // percentage
  done: boolean;
};

type Status = 'intro' | 'playing' | 'pause' | 'interlude' | 'done';
type RoundType = 'numbers' | 'letters' | 'even' | 'odd';
type Bounds = { width: number; height: number };

function times<T>(count: number, factory: (index: number) => T): T[] {
  const result: T[] = [];
  for (let i = 0; i < count; i += 1) {
    result.push(factory(i));
  }
  return result;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

const rounds = times(20, (i) => i + 3); // lengths 3..22
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function letterForIndex(idx: number) {
  return letters[idx % letters.length];
}

const circleSize = 76; // matches the touchable wrapper in NumberCircle
const paddingOptions = [16, 8, 4, 0]; // try generous padding first, then relax if needed

function pickGrid(count: number, bounds: Bounds) {
  let chosen:
    | {
        cols: number;
        rows: number;
        cellW: number;
        cellH: number;
        padding: number;
      }
    | null = null;

  for (const padding of paddingOptions) {
    const usableWidth = Math.max(circleSize, bounds.width - padding * 2);
    const usableHeight = Math.max(circleSize, bounds.height - padding * 2);

    for (let cols = 1; cols <= count; cols += 1) {
      const rows = Math.ceil(count / cols);
      const cellW = usableWidth / cols;
      const cellH = usableHeight / rows;
      if (cellW < circleSize || cellH < circleSize) continue;
      const spacing = Math.min(cellW, cellH);

      if (!chosen || spacing > Math.min(chosen.cellW, chosen.cellH)) {
        chosen = { cols, rows, cellW, cellH, padding };
      }
    }

    if (chosen) {
      return chosen;
    }
  }

  // As a final fallback (should rarely be needed), pack using the tightest option available.
  const tightPadding = paddingOptions[paddingOptions.length - 1];
  const usableWidth = Math.max(circleSize, bounds.width - tightPadding * 2);
  const usableHeight = Math.max(circleSize, bounds.height - tightPadding * 2);
  const cols = Math.max(1, Math.floor(usableWidth / circleSize));
  const rows = Math.max(1, Math.ceil(count / Math.max(1, cols)));
  const cellW = Math.max(circleSize, usableWidth / Math.max(1, cols));
  const cellH = Math.max(circleSize, usableHeight / Math.max(1, rows));

  return { cols: Math.max(1, cols), rows: Math.max(1, rows), cellW, cellH, padding: tightPadding };
}

function gridPositions(count: number, bounds: Bounds): { x: number; y: number }[] {
  const grid = pickGrid(count, bounds);
  const jitterAllowanceX = Math.max(0, (grid.cellW - circleSize) / 2 - 2);
  const jitterAllowanceY = Math.max(0, (grid.cellH - circleSize) / 2 - 2);
  const radius = circleSize / 2;
  const minX = radius + grid.padding;
  const minY = radius + grid.padding;
  const maxX = bounds.width - radius - grid.padding;
  const maxY = bounds.height - radius - grid.padding;

  const centers: { x: number; y: number }[] = [];
  for (let row = 0; row < grid.rows; row += 1) {
    for (let col = 0; col < grid.cols; col += 1) {
      centers.push({
        x: grid.padding + col * grid.cellW + grid.cellW / 2,
        y: grid.padding + row * grid.cellH + grid.cellH / 2,
      });
    }
  }

  const shuffled = shuffle(centers).slice(0, count);

  return shuffled.map((center) => {
    const offsetX = jitterAllowanceX ? (Math.random() * 2 - 1) * jitterAllowanceX : 0;
    const offsetY = jitterAllowanceY ? (Math.random() * 2 - 1) * jitterAllowanceY : 0;
    const x = Math.min(maxX, Math.max(minX, center.x + offsetX));
    const y = Math.min(maxY, Math.max(minY, center.y + offsetY));
    return {
      x: (x / bounds.width) * 100,
      y: (y / bounds.height) * 100,
    };
  });
}

function labelForPosition(position: number, roundType: RoundType) {
  switch (roundType) {
    case 'letters':
      return letterForIndex(position - 1);
    case 'even':
      return String(position * 2);
    case 'odd':
      return String(position * 2 - 1);
    case 'numbers':
    default:
      return String(position);
  }
}

function generateRoundTypes(count: number): RoundType[] {
  const modes: RoundType[] = ['numbers', 'letters', 'even', 'odd'];
  const schedule: RoundType[] = [];
  let remaining = count;

  while (remaining >= modes.length) {
    schedule.push(...shuffle(modes));
    remaining -= modes.length;
  }

  if (remaining > 0) {
    const partial = shuffle(modes).slice(0, remaining);
    schedule.push(...partial);
  }

  return schedule;
}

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

  useEffect(() => {
    if (bounds) boundsRef.current = bounds;
  }, [bounds]);

  const totalRounds = rounds.length;

  const start = useCallback(
    (newBounds?: Bounds) => {
      if (newBounds) boundsRef.current = newBounds;
      const effectiveBounds = boundsRef.current ?? Dimensions.get('window');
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
        setTimeout(() => nextRound(), 3000);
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

function spawnItems(count: number, roundType: RoundType, bounds: Bounds): CountingItem[] {
  const positions = gridPositions(count, bounds);
  return times(count, (idx) => ({
    id: idx,
    label: labelForPosition(idx + 1, roundType),
    x: positions[idx].x,
    y: positions[idx].y,
    done: false,
  }));
}

