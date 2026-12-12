import { countCue } from './countdown';
it('crosses at 10, suppresses repeat seconds, pause and expiry', () => {
  expect(countCue(11, 12, false)).toBe('countdown.tick');
  expect(countCue(10, 11, false)).toBe('countdown.urgent');
  for (let i = 10; i >= 1; i--) {
    expect(countCue(i, i + 1, false)).toBe(i<=5?'countdown.final':'countdown.urgent');
    expect(countCue(i, i, false)).toBeUndefined();
    expect(countCue(i, i + 1, true)).toBeUndefined();
  }
  expect(countCue(0, 1, false)).toBeUndefined();
  expect(countCue(5, undefined, false)).toBe('countdown.final');
});
