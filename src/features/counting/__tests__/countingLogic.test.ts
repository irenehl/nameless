import { circleSize, generateRoundTypes, gridPositions, labelForPosition, rounds, spawnItems } from '../countingLogic';

const bounds = { width: 360, height: 560 };

describe('labelForPosition', () => {
  it.each([
    ['numbers', 1, '1'],
    ['numbers', 12, '12'],
    ['letters', 1, 'A'],
    ['letters', 26, 'Z'],
    ['even', 1, '2'],
    ['even', 4, '8'],
    ['odd', 1, '1'],
    ['odd', 4, '7'],
  ] as const)('%s at position %d is %s', (type, position, expected) => {
    expect(labelForPosition(position, type)).toBe(expected);
  });
});

describe('generateRoundTypes', () => {
  it('returns one type per round and uses every mode in each block of 4', () => {
    const schedule = generateRoundTypes(rounds.length);
    expect(schedule).toHaveLength(rounds.length);
    for (let i = 0; i + 4 <= schedule.length; i += 4) {
      expect(new Set(schedule.slice(i, i + 4)).size).toBe(4);
    }
  });
});

describe('gridPositions', () => {
  it.each(rounds)('places %d items inside the field without overlapping', (count) => {
    const positions = gridPositions(count, bounds).map((p) => ({
      x: (p.x / 100) * bounds.width,
      y: (p.y / 100) * bounds.height,
    }));
    expect(positions).toHaveLength(count);

    const r = circleSize / 2;
    for (const p of positions) {
      expect(p.x).toBeGreaterThanOrEqual(r - 0.01);
      expect(p.x).toBeLessThanOrEqual(bounds.width - r + 0.01);
      expect(p.y).toBeGreaterThanOrEqual(r - 0.01);
      expect(p.y).toBeLessThanOrEqual(bounds.height - r + 0.01);
    }
    for (let i = 0; i < positions.length; i += 1) {
      for (let j = i + 1; j < positions.length; j += 1) {
        const d = Math.hypot(positions[i].x - positions[j].x, positions[i].y - positions[j].y);
        expect(d).toBeGreaterThanOrEqual(circleSize - 4);
      }
    }
  });
});

describe('spawnItems', () => {
  it('creates sequential labels with nothing marked done', () => {
    const items = spawnItems(5, 'letters', bounds);
    expect(items.map((i) => i.label)).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(items.every((i) => !i.done)).toBe(true);
  });
});
