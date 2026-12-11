/**
 * Seeded, deterministic randomness for game logic.
 * Logic never calls Math.random(); it receives a seed and derives everything from it,
 * so any draw can be replayed and tested.
 */
export interface Rng {
  /** Uniform unsigned 32-bit integer. */
  uint32(): number;
  /** Uniform float in [0, 1). */
  float(): number;
  /** Uniform integer in [0, maxExclusive). Unbiased (rejection sampling). */
  int(maxExclusive: number): number;
}

const TWO_POW_32 = 0x1_0000_0000;

/** mulberry32: tiny, fast, good-enough statistical quality for party games. */
export function createRng(seed: number): Rng {
  let state = seed >>> 0;

  const uint32 = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };

  const int = (maxExclusive: number): number => {
    if (!Number.isInteger(maxExclusive) || maxExclusive <= 0 || maxExclusive > TWO_POW_32) {
      throw new RangeError(`int() needs a positive integer bound, got ${maxExclusive}`);
    }
    // Reject the top sliver that would make some results more likely than others.
    const limit = TWO_POW_32 - (TWO_POW_32 % maxExclusive);
    let x = uint32();
    while (x >= limit) x = uint32();
    return x % maxExclusive;
  };

  return { uint32, int, float: () => uint32() / TWO_POW_32 };
}

/** Fisher-Yates shuffle. Returns a new array. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pick<T>(items: readonly T[], rng: Rng): T {
  if (items.length === 0) throw new RangeError('pick() from an empty list');
  return items[rng.int(items.length)];
}
