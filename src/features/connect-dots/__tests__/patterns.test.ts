import { connectPatterns, getRandomPatterns, PATTERNS_PER_SESSION } from '../patterns';

describe('connectPatterns', () => {
  it('has unique ids', () => {
    const ids = connectPatterns.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(connectPatterns.map((p) => [p.id, p] as const))('%s has sequential dots inside the field', (_id, pattern) => {
    expect(pattern.dots.length).toBeGreaterThanOrEqual(3);
    pattern.dots.forEach((dot, idx) => {
      expect(dot.id).toBe(idx + 1);
      expect(dot.x).toBeGreaterThanOrEqual(0);
      expect(dot.x).toBeLessThanOrEqual(1);
      expect(dot.y).toBeGreaterThanOrEqual(0);
      expect(dot.y).toBeLessThanOrEqual(1);
    });
  });
});

describe('getRandomPatterns', () => {
  it('returns distinct patterns for a session', () => {
    const session = getRandomPatterns();
    expect(session).toHaveLength(Math.min(PATTERNS_PER_SESSION, connectPatterns.length));
    expect(new Set(session.map((p) => p.id)).size).toBe(session.length);
  });
});
