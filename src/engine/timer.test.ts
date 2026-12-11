import {
  createCountdown,
  pauseCountdown,
  remainingMs,
  resetCountdown,
  settleCountdown,
  startCountdown,
} from './timer';

describe('countdown', () => {
  it('derives remaining time from the clock', () => {
    const c = startCountdown(createCountdown(60_000), 1_000);
    expect(remainingMs(c, 1_000)).toBe(60_000);
    expect(remainingMs(c, 31_000)).toBe(30_000);
    expect(remainingMs(c, 99_000)).toBe(0);
  });

  it('pauses and resumes without losing or gaining time', () => {
    let c = startCountdown(createCountdown(10_000), 0);
    c = pauseCountdown(c, 4_000);
    expect(c.status).toBe('paused');
    expect(remainingMs(c, 50_000)).toBe(6_000); // time passes while paused (e.g. a phone call)
    c = startCountdown(c, 50_000);
    expect(remainingMs(c, 53_000)).toBe(3_000);
  });

  it('finishes when time is up, and pausing after that finishes it', () => {
    const running = startCountdown(createCountdown(1_000), 0);
    expect(settleCountdown(running, 999).status).toBe('running');
    expect(settleCountdown(running, 1_000).status).toBe('finished');
    expect(pauseCountdown(running, 2_000).status).toBe('finished');
  });

  it('ignores invalid transitions and resets', () => {
    const idle = createCountdown(5_000);
    expect(pauseCountdown(idle, 10)).toBe(idle);
    const running = startCountdown(idle, 0);
    expect(startCountdown(running, 100)).toBe(running);
    expect(resetCountdown(running)).toEqual(idle);
    expect(() => createCountdown(0)).toThrow(RangeError);
  });
});
