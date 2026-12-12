export function countCue(second: number, previous: number | undefined, paused: boolean) {
  if (paused || second <= 0 || (previous!==undefined && second >= previous)) return;
  return second<=5?'countdown.final': second <= 10 ? 'countdown.urgent' : 'countdown.tick';
}
