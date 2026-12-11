import { createRng, pick, shuffle } from './rng';

describe('createRng', () => {
  it('is deterministic for a seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    const seqA = Array.from({ length: 20 }, () => a.uint32());
    const seqB = Array.from({ length: 20 }, () => b.uint32());
    expect(seqA).toEqual(seqB);
    expect(createRng(43).uint32()).not.toBe(seqA[0]);
  });

  it('int() stays in range and is close to uniform', () => {
    const rng = createRng(7);
    const buckets = [0, 0, 0, 0, 0, 0, 0];
    const n = 70_000;
    for (let i = 0; i < n; i++) buckets[rng.int(7)]++;
    for (const count of buckets) {
      expect(count).toBeGreaterThan((n / 7) * 0.95);
      expect(count).toBeLessThan((n / 7) * 1.05);
    }
  });

  it('float() is in [0, 1)', () => {
    const rng = createRng(1);
    for (let i = 0; i < 1000; i++) {
      const f = rng.float();
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(1);
    }
  });

  it('rejects invalid bounds', () => {
    const rng = createRng(1);
    expect(() => rng.int(0)).toThrow(RangeError);
    expect(() => rng.int(2.5)).toThrow(RangeError);
  });
});

describe('shuffle / pick', () => {
  it('shuffle returns a permutation and leaves the input alone', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = shuffle(input, createRng(9));
    expect(out).toHaveLength(8);
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('shuffle puts every item in the first slot about equally often', () => {
    const rng = createRng(11);
    const counts = new Map<string, number>();
    for (let i = 0; i < 30_000; i++) {
      const first = shuffle(['a', 'b', 'c'], rng)[0];
      counts.set(first, (counts.get(first) ?? 0) + 1);
    }
    for (const c of counts.values()) expect(Math.abs(c - 10_000)).toBeLessThan(500);
  });

  it('pick throws on empty input', () => {
    expect(() => pick([], createRng(1))).toThrow(RangeError);
  });
});
