import { mergeWithDefaults } from '../storage';

describe('mergeWithDefaults', () => {
  it('fills keys missing from older stored data', () => {
    expect(mergeWithDefaults({ a: 1, b: true }, { a: 2 })).toEqual({ a: 2, b: true });
  });

  it('returns stored arrays and primitives as-is', () => {
    expect(mergeWithDefaults<number[]>([], [1, 2])).toEqual([1, 2]);
    expect(mergeWithDefaults(0, 5)).toBe(5);
  });
});
