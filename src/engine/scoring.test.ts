import { addPoints, standings, totals, undoLast, type ScoreEvent } from './scoring';

const ev = (competitorId: string, points: number, i: number): ScoreEvent => ({
  id: `e${i}`,
  competitorId,
  points,
  at: i,
});

describe('scoring', () => {
  it('totals and undo', () => {
    let events: ScoreEvent[] = [];
    events = addPoints(events, ev('a', 3, 1));
    events = addPoints(events, ev('b', 1, 2));
    events = addPoints(events, ev('a', 2, 3));
    expect(totals(events).get('a')).toBe(5);
    events = undoLast(events);
    expect(totals(events).get('a')).toBe(3);
    expect(() => addPoints(events, ev('a', NaN, 4))).toThrow(RangeError);
  });

  it('ranks with shared ranks for ties and includes zero scorers', () => {
    const events = [ev('a', 5, 1), ev('b', 5, 2), ev('c', 2, 3)];
    expect(standings(['a', 'b', 'c', 'd'], events)).toEqual([
      { competitorId: 'a', points: 5, rank: 1 },
      { competitorId: 'b', points: 5, rank: 1 },
      { competitorId: 'c', points: 2, rank: 3 },
      { competitorId: 'd', points: 0, rank: 4 },
    ]);
  });
});
