/**
 * Raffle Roulette rules. Pure: no React, no Expo, no storage.
 *
 * Fairness: the winner is chosen first, uniformly from the eligible entrants, using a
 * seeded RNG. The wheel's final rotation is then computed so that the pointer lands
 * inside that winner's segment. `segmentAtPointer` is the inverse used to prove the
 * displayed result always matches the selected winner.
 */
import { createRng, type Rng } from '@/engine/rng';
import type { GameDefinition } from '@/engine/session';

export const MIN_ENTRANTS = 2;
export const MAX_NAME_LENGTH = 40;
const MIN_SPINS = 5;
const MAX_SPINS = 7;
/** Keep the pointer this far inside a segment so it never rests on a border. */
const SEGMENT_SAFE_MARGIN = 0.15;

export interface Entrant {
  id: string;
  name: string;
  createdAt: number;
}

export interface Draw {
  id: string;
  entrantId: string;
  entrantName: string;
  prize: string;
  seed: number;
  drawnAt: number;
  /** Set when the host starts a new round; cleared draws no longer exclude anyone. */
  clearedAt: number | null;
}

// ---------- names ----------

export function normalizeName(raw: string): string {
  return Array.from(raw.normalize('NFC').replace(/\s+/g, ' ').trim()).slice(0, MAX_NAME_LENGTH).join('').trim();
}

const nameKey = (name: string) => normalizeName(name).toLocaleLowerCase();

/** Splits pasted text on new lines, commas and semicolons. */
export function parseNames(input: string): string[] {
  return input
    .split(/[\n,;]+/)
    .map(normalizeName)
    .filter((n) => n.length > 0);
}

/** Which of `candidates` are new, and which already exist (case-insensitive). */
export function partitionNewNames(
  existing: readonly string[],
  candidates: readonly string[],
): { added: string[]; duplicates: string[] } {
  const seen = new Set(existing.map(nameKey));
  const added: string[] = [];
  const duplicates: string[] = [];
  for (const name of candidates) {
    const key = nameKey(name);
    if (seen.has(key)) duplicates.push(name);
    else {
      seen.add(key);
      added.push(name);
    }
  }
  return { added, duplicates };
}

// ---------- eligibility ----------

export function activeWinnerIds(draws: readonly Draw[]): Set<string> {
  return new Set(draws.filter((d) => d.clearedAt === null).map((d) => d.entrantId));
}

export function eligibleEntrants(
  entrants: readonly Entrant[],
  draws: readonly Draw[],
  excludePreviousWinners: boolean,
): Entrant[] {
  if (!excludePreviousWinners) return entrants.slice();
  const won = activeWinnerIds(draws);
  return entrants.filter((e) => !won.has(e.id));
}

// ---------- wheel geometry ----------
// Segment i covers clockwise angles [i * s, (i + 1) * s) measured from the pointer at
// 12 o'clock, in the wheel's own frame. Rotating the wheel clockwise by R degrees puts
// wheel angle (-R mod 360) under the pointer.

const mod360 = (deg: number) => ((deg % 360) + 360) % 360;

export function segmentAtPointer(rotationDeg: number, segmentCount: number): number {
  const s = 360 / segmentCount;
  const underPointer = mod360(-rotationDeg);
  return Math.min(segmentCount - 1, Math.floor(underPointer / s));
}

export function computeSpinTarget(
  currentRotationDeg: number,
  segmentCount: number,
  winnerIndex: number,
  rng: Rng,
): number {
  if (winnerIndex < 0 || winnerIndex >= segmentCount) throw new RangeError('winnerIndex out of range');
  const s = 360 / segmentCount;
  const within = SEGMENT_SAFE_MARGIN + rng.float() * (1 - 2 * SEGMENT_SAFE_MARGIN);
  const landAngle = (winnerIndex + within) * s;
  const delta = mod360(-landAngle - currentRotationDeg);
  const spins = MIN_SPINS + rng.int(MAX_SPINS - MIN_SPINS + 1);
  return currentRotationDeg + spins * 360 + delta;
}

// ---------- spin state machine ----------

export interface SpinResult {
  draw: Omit<Draw, 'clearedAt'>;
  /** The exact list drawn on the wheel while spinning. */
  wheel: Entrant[];
  winnerIndex: number;
}

export type RaffleState =
  | { phase: 'idle'; rotation: number }
  | { phase: 'spinning'; rotation: number; result: SpinResult }
  | { phase: 'revealed'; rotation: number; result: SpinResult };

export type RaffleAction =
  | { type: 'spin'; eligible: readonly Entrant[]; prize: string; seed: number; now: number }
  | { type: 'settled' }
  | { type: 'dismiss' };

export function reduceRaffle(state: RaffleState, action: RaffleAction): RaffleState {
  switch (action.type) {
    case 'spin': {
      if (state.phase !== 'idle' || action.eligible.length < MIN_ENTRANTS) return state;
      const rng = createRng(action.seed);
      const wheel = action.eligible.slice();
      const winnerIndex = rng.int(wheel.length);
      const winner = wheel[winnerIndex];
      const rotation = computeSpinTarget(state.rotation, wheel.length, winnerIndex, rng);
      return {
        phase: 'spinning',
        rotation,
        result: {
          wheel,
          winnerIndex,
          draw: {
            id: `draw_${action.now.toString(36)}_${action.seed.toString(36)}`,
            entrantId: winner.id,
            entrantName: winner.name,
            prize: action.prize,
            seed: action.seed,
            drawnAt: action.now,
          },
        },
      };
    }
    case 'settled':
      return state.phase === 'spinning' ? { ...state, phase: 'revealed' } : state;
    case 'dismiss':
      // Normalize so the number never grows without bound across many spins.
      return state.phase === 'revealed' ? { phase: 'idle', rotation: mod360(state.rotation) } : state;
    default:
      return state;
  }
}

export const raffleGame: GameDefinition<Record<string, never>, RaffleState, RaffleAction> = {
  id: 'raffle',
  stateSchemaVersion: 1,
  createInitialState: () => ({ phase: 'idle', rotation: 0 }),
  reduce: reduceRaffle,
};
