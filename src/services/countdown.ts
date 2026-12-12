export function countCue(second: number, previous: number | undefined, paused: boolean) {
  if (paused || second <= 0 || second === previous) return;
  return second <= 10 ? 'countdown.urgent' : 'countdown.tick';
}
