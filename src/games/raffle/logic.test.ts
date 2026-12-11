import { createRng } from '@/engine/rng';
import { applyEnvelope, createSession } from '@/engine/session';
import {
  computeSpinTarget,
  eligibleEntrants,
  MIN_ENTRANTS,
  normalizeName,
  parseNames,
  partitionNewNames,
  raffleGame,
  reduceRaffle,
  segmentAtPointer,
  type Draw,
  type Entrant,
  type RaffleState,
} from './logic';

const people = (n: number): Entrant[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Tao ${i}`, createdAt: i }));

const draw = (entrantId: string, clearedAt: number | null = null): Draw => ({
  id: `d-${entrantId}`,
  entrantId,
  entrantName: entrantId,
  prize: '₱500',
  seed: 1,
  drawnAt: 1,
  clearedAt,
});

describe('names', () => {
  it('normalizes spacing and length', () => {
    expect(normalizeName('  Ma.   Cristina  ')).toBe('Ma. Cristina');
    expect(normalizeName('x'.repeat(60))).toHaveLength(40);
  });

  it('parses pasted lists', () => {
    expect(parseNames('Jun-Jun, Niño\nLola Bining;; ,  ')).toEqual(['Jun-Jun', 'Niño', 'Lola Bining']);
  });

  it('flags case-insensitive duplicates, including within the same paste', () => {
    expect(partitionNewNames(['Niño'], ['niño', 'Ana', 'ANA', 'Ben'])).toEqual({
      added: ['Ana', 'Ben'],
      duplicates: ['niño', 'ANA'],
    });
  });
});

describe('eligibility', () => {
  const all = people(4);

  it('excludes current-round winners only when enabled', () => {
    const draws = [draw('p1'), draw('p2', 999)];
    expect(eligibleEntrants(all, draws, true).map((e) => e.id)).toEqual(['p0', 'p2', 'p3']);
    expect(eligibleEntrants(all, draws, false)).toHaveLength(4);
  });
});

describe('wheel geometry: displayed result matches the selected winner', () => {
  it('lands inside the winner segment for every count, winner and many seeds', () => {
    for (let count = 2; count <= 60; count++) {
      for (let seed = 0; seed < 40; seed++) {
        const rng = createRng(seed * 7919 + count);
        const winner = rng.int(count);
        const start = rng.float() * 5000 - 2500;
        const target = computeSpinTarget(start, count, winner, rng);
        expect(segmentAtPointer(target, count)).toBe(winner);
        expect(target - start).toBeGreaterThanOrEqual(5 * 360);
        expect(target - start).toBeLessThan(8 * 360);
      }
    }
  });

  it('never rests on a segment border', () => {
    const count = 12;
    const s = 360 / count;
    for (let seed = 0; seed < 500; seed++) {
      const rng = createRng(seed);
      const target = computeSpinTarget(0, count, 3, rng);
      const underPointer = ((-target % 360) + 360) % 360;
      const offsetInSegment = underPointer / s - 3;
      expect(offsetInSegment).toBeGreaterThan(0.1);
      expect(offsetInSegment).toBeLessThan(0.9);
    }
  });

  it('maps rotation to segments clockwise from the pointer', () => {
    expect(segmentAtPointer(0, 4)).toBe(0);
    expect(segmentAtPointer(-100, 4)).toBe(1); // wheel turned back 100°: pointer sees 100°
    expect(segmentAtPointer(80, 4)).toBe(3); // turned forward 80°: pointer sees 280°
    expect(() => computeSpinTarget(0, 4, 4, createRng(1))).toThrow(RangeError);
  });
});

describe('spin reducer', () => {
  const idle: RaffleState = { phase: 'idle', rotation: 0 };

  it('selects uniformly among the eligible entrants', () => {
    const wheel = people(5);
    const counts = new Map<string, number>();
    const n = 25_000;
    for (let seed = 0; seed < n; seed++) {
      const s = reduceRaffle(idle, { type: 'spin', eligible: wheel, prize: 'x', seed, now: 1 });
      if (s.phase !== 'spinning') throw new Error('expected spinning');
      counts.set(s.result.draw.entrantId, (counts.get(s.result.draw.entrantId) ?? 0) + 1);
    }
    expect(counts.size).toBe(5);
    for (const c of counts.values()) expect(Math.abs(c - n / 5)).toBeLessThan(n / 5 * 0.06);
  });

  it('records a winner whose segment is under the pointer', () => {
    const wheel = people(9);
    for (let seed = 0; seed < 200; seed++) {
      const s = reduceRaffle(idle, { type: 'spin', eligible: wheel, prize: '₱1,000', seed, now: 5 });
      if (s.phase !== 'spinning') throw new Error('expected spinning');
      const shown = s.result.wheel[segmentAtPointer(s.rotation, s.result.wheel.length)];
      expect(shown.id).toBe(s.result.draw.entrantId);
      expect(s.result.draw.prize).toBe('₱1,000');
    }
  });

  it('never picks a previous winner when exclusion is on', () => {
    const entrants = people(6);
    let draws: Draw[] = [];
    for (let round = 0; round < 6; round++) {
      const eligible = eligibleEntrants(entrants, draws, true);
      const s = reduceRaffle(idle, { type: 'spin', eligible, prize: 'x', seed: round * 31 + 3, now: round });
      if (s.phase !== 'spinning') {
        expect(eligible.length).toBeLessThan(MIN_ENTRANTS);
        break;
      }
      expect(draws.map((d) => d.entrantId)).not.toContain(s.result.draw.entrantId);
      draws = [...draws, { ...s.result.draw, clearedAt: null }];
    }
    expect(new Set(draws.map((d) => d.entrantId)).size).toBe(draws.length);
    expect(draws.length).toBe(5); // the 6th spin is refused: only one person left
  });

  it('follows idle → spinning → revealed → idle and refuses invalid actions', () => {
    const tooFew = reduceRaffle(idle, { type: 'spin', eligible: people(1), prize: 'x', seed: 1, now: 1 });
    expect(tooFew).toBe(idle);
    expect(reduceRaffle(idle, { type: 'settled' })).toBe(idle);

    const spinning = reduceRaffle(idle, { type: 'spin', eligible: people(3), prize: 'x', seed: 1, now: 1 });
    expect(spinning.phase).toBe('spinning');
    expect(reduceRaffle(spinning, { type: 'spin', eligible: people(3), prize: 'x', seed: 2, now: 2 })).toBe(spinning);

    const revealed = reduceRaffle(spinning, { type: 'settled' });
    expect(revealed.phase).toBe('revealed');
    const back = reduceRaffle(revealed, { type: 'dismiss' });
    expect(back.phase).toBe('idle');
    expect(back.rotation).toBeGreaterThanOrEqual(0);
    expect(back.rotation).toBeLessThan(360);
  });

  it('works through the shared session envelope contract', () => {
    let session = createSession(raffleGame, { id: 's1', config: {}, seed: 1, now: 0 });
    const action = { type: 'spin' as const, eligible: people(3), prize: 'x', seed: 4, now: 1 };
    session = applyEnvelope(raffleGame, session, { sessionId: 's1', seq: 1, actorId: 'local', at: 1, action });
    expect(session.seq).toBe(1);
    expect(session.state.phase).toBe('spinning');
    const stale = applyEnvelope(raffleGame, session, { sessionId: 's1', seq: 1, actorId: 'local', at: 2, action });
    expect(stale).toBe(session);
  });
});
