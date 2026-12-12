import { begin, step, options, placements, type Kind, type Run, type Action } from './logic';
import { banks, validate } from './content';
const play = (kind: Kind, n = 2) =>
  step(
    begin({ ...options(kind), names: Array.from({ length: n }, (_, i) => 'P' + i), rounds: 1 }, 42),
    { type: 'start' },
    0,
  );
const live = (kind: Kind, n = 2) => step(play(kind, n), { type: 'time' }, 3000);
const go = (s: Run, type: Action['type'], i = 0, now = 4000) => step(s, { type, i }, now);
it('validates all localized decks', () => expect(validate()).toEqual([]));
it('rejects invalid set ups', () => {
  expect(() => begin({ ...options('trip'), names: [] }, 1)).toThrow();
  expect(() => begin({ ...options('stopdance'), names: ['A'] }, 1)).toThrow();
});
it('does not score after expiry, pause or a duplicate answer', () => {
  const a = live('henyo'),
    p = go(a, 'pause');
  expect(go(p, 'hit')).toBe(p);
  const r = go(p, 'resume', 0, 20000);
  expect(r.end).toBe(a.end + 16000);
  const b = go(r, 'hit', 0, r.end);
  expect(b.scores).toEqual([0, 0]);
  expect(b.phase).toBe('review');
  const win = go(a, 'hit');
  expect(go(win, 'hit')).toBe(win);
  const next = go(win, 'next');
  expect(next.turn).toBe(1);
  expect(next.card).not.toBe(a.card);
});
it('scores acting and replacement missions', () => {
  let a = live('charades');
  for (let i = 0; i < 5; i++) a = go(a, 'hit', 0, 4000 + i * 1000);
  expect(a.scores[0]).toBe(5);
  expect(go(a, 'time', 0, a.end).phase).toBe('review');
  const b = live('bringme'),
    c = go(b, 'pass');
  expect(c.card).not.toBe(b.card);
  expect(go(c, 'hit', 1, 5000).scores).toEqual([0, 1]);
});
it('rejects unassigned, repeated and rapid awards, including after restore', () => {
  let s = live('gameshow');
  expect(go(s, 'hit', 0)).toBe(s);
  s = go(s, 'select', 1, 5000);
  s = go(s, 'hit', 0, 5100);
  expect(go(s, 'hit', 1, 5100)).toBe(s);
  expect(go(s, 'hit', 0, 6000)).toBe(s);
  const restored = JSON.parse(JSON.stringify(s));
  expect(go(restored, 'undo', 0, 6100).scores).toEqual([0, 0]);
});
it('locks trivia and cycles unique questions', () => {
  const a = live('trivia'),
    b = go(a, 'hit', 0);
  expect(b.scores[0]).toBe(1);
  expect(go(b, 'hit', 1)).toBe(b);
  expect(new Set(a.deck).size).toBe(banks.trivia.length);
});
it('requires exactly one elimination per stop, allows undo and protects the winner', () => {
  expect(() => begin({ ...options('trip'), names: ['Ana'] }, 0)).toThrow();
  let s = live('trip', 3);
  s = go(s, 'freeze');
  expect(go(s, 'start')).toBe(s);
  s = go(s, 'out', 2);
  expect(go(s, 'out', 1)).toBe(s);
  expect(go(s, 'undo').scores).toEqual([1, 1, 1]);
  s = go(go(go(s, 'start'), 'freeze'), 'out', 0);
  expect(go(s, 'start')).toBe(s);
  expect(go(s, 'finish').scores).toEqual([0, 1, 0]);
});
it('locks bayong choices and reveals only the committed gift or accepted offer', () => {
  const c = { ...options('bayong'), rounds: 2, prizes: ['Tea', 'Pie', 'Cake', 'Fig'], offer: 'Jam' };
  const start = begin(c, 7);
  const pick = go(start, 'pick', 1);
  expect(go(pick, 'pick', 2)).toBe(pick);
  const offered = step(pick, { type: 'offer', text: 'Cocoa' }, 1);
  const accepted = go(offered, 'accept');
  expect(accepted.outcomes[0].gift).toBe('Cocoa');
  expect(go(accepted, 'keep')).toBe(accepted);
  const kept = go(JSON.parse(JSON.stringify(pick)), 'keep');
  expect(kept.outcomes[0].gift).toBe(start.slots[1]);
  const next = go(kept, 'next');
  expect(next.slots).not.toContain(start.slots[1]);
  expect(go(next, 'pick', 7)).toBe(next);
  expect(go(go(go(next, 'pick', 0), 'keep'), 'next').phase).toBe('final');
});
it('runs freeze cycles with host decisions', () => {
  let s = live('stopdance', 3);
  s = go(s, 'freeze');
  s = go(s, 'out', 1);
  s = go(s, 'out', 2);
  expect(s.scores).toEqual([1, 0, 0]);
  expect(go(s, 'start')).toBe(s);
  expect(go(s, 'finish').phase).toBe('final');
});
it('supports free play without a competition', () => {
  let s = begin({ ...options('stopdance'), free: true, names: ['★'] }, 7);
  s = go(s, 'start');
  expect(s.end).toBe(0);
  expect(go(s, 'finish').phase).toBe('final');
});
it('shares placements, never gives points for zero', () => {
  expect(placements([5, 5, 4, 0])).toEqual([3, 3, 1, 0]);
});
