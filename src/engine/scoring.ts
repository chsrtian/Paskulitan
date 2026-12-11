/**
 * Score ledger shared by all games. Scores are an append-only list of events,
 * which makes "undo last score" trivial and keeps a full history for the leaderboard.
 */
export interface ScoreEvent {
  id: string;
  /** A player or team id. */
  competitorId: string;
  points: number;
  at: number;
}

export interface Standing {
  competitorId: string;
  points: number;
  /** Standard competition ranking: ties share a rank, the next rank skips (1, 1, 3). */
  rank: number;
}

export function addPoints(events: readonly ScoreEvent[], event: ScoreEvent): ScoreEvent[] {
  if (!Number.isFinite(event.points)) throw new RangeError('Points must be a finite number');
  return [...events, event];
}

export function undoLast(events: readonly ScoreEvent[]): ScoreEvent[] {
  return events.slice(0, -1);
}

export function totals(events: readonly ScoreEvent[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const e of events) out.set(e.competitorId, (out.get(e.competitorId) ?? 0) + e.points);
  return out;
}

/** Every competitor appears, even with zero points. Ties keep the input order. */
export function standings(competitorIds: readonly string[], events: readonly ScoreEvent[]): Standing[] {
  const sums = totals(events);
  const rows = competitorIds.map((id, order) => ({ id, order, points: sums.get(id) ?? 0 }));
  rows.sort((a, b) => b.points - a.points || a.order - b.order);
  let rank = 0;
  return rows.map((row, i) => {
    if (i === 0 || row.points !== rows[i - 1].points) rank = i + 1;
    return { competitorId: row.id, points: row.points, rank };
  });
}
