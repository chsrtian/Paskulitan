/**
 * Countdown that is derived from the clock, never from counting ticks:
 * ticks drift and stop while the app is in the background.
 * `now` is always passed in, so this stays pure and testable.
 */
export type Countdown =
  | { status: 'idle'; durationMs: number; remainingMs: number }
  | { status: 'running'; durationMs: number; endsAt: number }
  | { status: 'paused'; durationMs: number; remainingMs: number }
  | { status: 'finished'; durationMs: number };

export function createCountdown(durationMs: number): Countdown {
  if (!(durationMs > 0)) throw new RangeError('Countdown duration must be positive');
  return { status: 'idle', durationMs, remainingMs: durationMs };
}

export function startCountdown(c: Countdown, now: number): Countdown {
  if (c.status === 'idle' || c.status === 'paused') {
    return { status: 'running', durationMs: c.durationMs, endsAt: now + c.remainingMs };
  }
  return c;
}

export function pauseCountdown(c: Countdown, now: number): Countdown {
  if (c.status !== 'running') return c;
  const remaining = c.endsAt - now;
  if (remaining <= 0) return { status: 'finished', durationMs: c.durationMs };
  return { status: 'paused', durationMs: c.durationMs, remainingMs: remaining };
}

export function remainingMs(c: Countdown, now: number): number {
  switch (c.status) {
    case 'running':
      return Math.max(0, c.endsAt - now);
    case 'finished':
      return 0;
    default:
      return c.remainingMs;
  }
}

/** Settle a running countdown whose time is up. Call on each display refresh. */
export function settleCountdown(c: Countdown, now: number): Countdown {
  if (c.status === 'running' && now >= c.endsAt) return { status: 'finished', durationMs: c.durationMs };
  return c;
}

export function resetCountdown(c: Countdown): Countdown {
  return createCountdown(c.durationMs);
}
