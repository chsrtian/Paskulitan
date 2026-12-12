import { begin, step, options, winning, ball, placements, type Kind, type Run, type Action } from './logic';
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
  expect(() => begin({ ...options('monito'), names: [] }, 1)).toThrow();
  expect(() => begin({ ...options('stopdance'), names:['A'] },1)).toThrow();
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
 let s=live('gameshow');
 expect(go(s,'hit',0)).toBe(s);
 s=go(s,'select',1,5000);
 s=go(s,'hit',0,5100);
 expect(go(s,'hit',1,5100)).toBe(s);
 expect(go(s,'hit',0,6000)).toBe(s);
 const restored=JSON.parse(JSON.stringify(s));
 expect(go(restored,'undo',0,6100).scores).toEqual([0,0]);
});
it('locks trivia and cycles unique questions', () => {
  const a = live('trivia'),
    b = go(a, 'hit', 0);
  expect(b.scores[0]).toBe(1);
  expect(go(b, 'hit', 1)).toBe(b);
  expect(new Set(a.deck).size).toBe(banks.trivia.length);
});
it('deals valid unique cards and exhausts a 75 ball cage', () => {
  let a = live('bingo');
  for (const card of a.cards) {
    expect(new Set(card).size).toBe(25);
    card.forEach((v, i) => expect(i === 12 ? v === 0 : ball(v)[0] === 'BINGO'[i % 5]).toBe(true));
    expect(winning(card, [], 'blackout')).toBe(false);
  }
  for (let i = 0; i < 75; i++) a = go(a, 'call', 0, 4000 + 1000 * i);
  expect(new Set(a.called).size).toBe(75);
  expect(winning(a.cards[0], a.called, 'blackout')).toBe(true);
  expect(go(a, 'claim', 0, 80000).phase).toBe('final');
});
it('keeps gifts one-to-one and concealed between turns', () => {
  for (let n = 2; n < 40; n++) {
    let s = live('monito', n);
    expect(new Set(s.pairs).size).toBe(n);
    s.pairs.forEach((x, i) => expect(x).not.toBe(i));
    for (let i = 0; i < n; i++) {
      s = go(s, 'open', 0, 4000 + i * 2000);
      expect(s.phase).toBe('private');
      s = go(s, 'close', 0, 5000 + i * 2000);
      expect(go(s, 'open', 0, 5010 + i * 2000)).toBe(s);
      expect(s.phase).toBe(i === n - 1 ? 'final' : 'playing');
    }
  }
});
it('runs freeze cycles with host decisions', () => {
  let s = live('stopdance', 3);
  s=go(s,'freeze');
  s=go(s,'out',1);
  s=go(s,'out',2);
  expect(s.scores).toEqual([1,0,0]);
  expect(go(s,'start')).toBe(s);
  expect(go(s,'finish').phase).toBe('final');
});
it('supports free play without a competition',()=>{
 let s=begin({...options('stopdance'),free:true,names:['★']},7);
 s=go(s,'start');
 expect(s.end).toBe(0);
 expect(go(s,'finish').phase).toBe('final');
});
it('shares placements, never gives points for zero', () => {
  expect(placements([5, 5, 4, 0])).toEqual([3, 3, 1, 0]);
});
