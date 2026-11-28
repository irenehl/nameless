export type CountingItem = {
  id: number;
  label: string;
  x: number; // percentage
  y: number; // percentage
  done: boolean;
};

export type RoundType = 'numbers' | 'letters' | 'even' | 'odd';
export type Bounds = { width: number; height: number };

export function times<T>(count: number, factory: (index: number) => T): T[] {
  const result: T[] = [];
  for (let i = 0; i < count; i += 1) {
    result.push(factory(i));
  }
  return result;
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/** Number of items per round: 3..22. */
export const rounds = times(20, (i) => i + 3); // lengths 3..22
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function letterForIndex(idx: number) {
  return letters[idx % letters.length];
}

export const circleSize = 76; // matches the touchable wrapper in NumberCircle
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

export function gridPositions(count: number, bounds: Bounds): { x: number; y: number }[] {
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

export function labelForPosition(position: number, roundType: RoundType) {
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

export function generateRoundTypes(count: number): RoundType[] {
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

export function spawnItems(count: number, roundType: RoundType, bounds: Bounds): CountingItem[] {
  const positions = gridPositions(count, bounds);
  return times(count, (idx) => ({
    id: idx,
    label: labelForPosition(idx + 1, roundType),
    x: positions[idx].x,
    y: positions[idx].y,
    done: false,
  }));
}

