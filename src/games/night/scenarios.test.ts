import { banks, local } from './content';
import { begin, step, options, winning, current, type Config, type Action } from './logic';
function run(config: Partial<Config> & Pick<Config, 'kind'>, seed = 7) {
  let now = 0;
  let s = begin({ ...options(config.kind), ...config }, seed);
  function act(type: Action['type'], i?: number) {
    now += 500;
    s = step(s, { type, i }, now);
    return s;
  }
  function expire() {
    now = s.end;
    s = step(s, { type: 'time' }, now);
    return s;
  }
  function start() {
    if (s.phase === 'ready') act('start');
    expect(s.phase).toBe('count');
    return expire();
  }
  return { start, act, expire, state: () => s };
}
it('finishes two balanced Henyo rounds and a rapid Charades match', () => {
  for (const kind of ['henyo', 'charades'] as const) {
    const { start, act, expire, state } = run({ kind, rounds: 2 });
    const seen = new Set();
    for (let i = 0; i < 4; i++) {
      const play = start();
      expect(play.turn % 2).toBe(i % 2);
      expect(seen.has(play.card)).toBe(false);
      seen.add(play.card);
      if (kind === 'henyo') {
        const penalized = act('penalty');
        expect(penalized.end).toBe(play.end - 5000);
        act(i === 1 ? 'pass' : 'hit');
      } else {
        act('pass');
        act('hit');
        if (i !== 1) act('hit');
        expect(expire().log.map((x) => x.result)).toContain('?');
      }
      expect(state().phase).toBe('review');
      act('next');
    }
    expect(state().phase).toBe('final');
    expect(state().scores).toEqual(kind === 'henyo' ? [2, 1] : [4, 3]);
  }
});
it('plays a mixed five-question match, no timer or answer leaks through duplicate inputs', () => {
  const { start, act, state } = run({ kind: 'trivia', rounds: 5, seconds: 0, names: ['Ana'] });
  const seen = new Set();
  for (let i = 0; i < 5; i++) {
    const play = start();
    expect(play.end).toBe(0);
    expect(play.order.slice().sort()).toEqual([0, 1, 2, 3]);
    expect(current(play)?.why.ceb).toBeTruthy();
    seen.add(play.card);
    const locked = act('hit', i % 2);
    expect(act('hit', 0)).toBe(locked);
    act('next');
  }
  expect(seen.size).toBe(5);
  expect(state().scores).toEqual([3]);
  expect(state().phase).toBe('final');
});
it('plays missions through a timeout and a skip', () => {
  const { start, act, expire, state } = run({ kind: 'bringme' });
  start();
  act('hit', 1);
  act('next');
  start();
  act('pass');
  expire();
  act('next');
  start();
  act('hit', 0);
  act('next');
  expect(state().phase).toBe('final');
  expect(state().scores).toEqual([1, 1]);
});
it.each([100,101])('keeps a score ledger across boards up to %i', target=>{
 const {start,act,state}=run({kind:'gameshow',target,rounds:1});
 const first=current(start())!;
 const scores=[0,0];
 act('select',1);
 expect(act('strike').scores).toEqual(scores);
 first.points.forEach((v,i)=>{
 const id=1-i%2;
 act('select',id);scores[id]+=v;
 expect(act('hit',i).scores).toEqual(scores);
 });
 expect(state().phase).toBe('review');
 act('next');const second=current(start())!;
 expect(state().scores).toEqual(scores);
 expect(state().chosen).toBe(-1);
 act('select',1);
 for(let i=0;i<second.points.length && scores[1]<target;i++){
 scores[1]+=second.points[i];act('hit',i);
 }
 expect(state().phase).toBe('review');
 const undo=act('undo');expect(undo.scores[1]).toBeLessThan(target);
 act('hit',undo.revealed.length);
 expect(act('next').phase).toBe('final');
 const final=state();expect(act('next')).toBe(final);expect(final.scores).toEqual(scores);
});
it('requires confirmation even on an exact 100',()=>{
 const {start,act,state}=run({kind:'gameshow'});
 const c=current(start())!;act('select',1);
 c.answers.forEach((_,i)=>act('hit',i));
 expect(state().scores).toEqual([0,100]);expect(state().phase).toBe('review');
 expect(act('next').phase).toBe('final');
});
it('hides private state on interruption and cannot reopen a closed envelope by repeating close', () => {
  const { start, act } = run({ kind: 'monito', names: ['A', 'B', 'C'] });
  const s = start();
  act('open');
  expect(act('pause').phase).toBe('playing');
  expect(act('resume').pairs).toEqual(s.pairs);
  act('open');
  const closed = act('close');
  expect(act('close')).toBe(closed);
  expect(closed.turn).toBe(1);
});
it('varies dance boundaries within range and keeps the last dancer', () => {
  const times = new Set<number>();
  for (let seed = 0; seed < 40; seed++) {
    const { start, act, expire } = run({ kind: 'stopdance', names: ['Ana', 'Ben', 'Cora'], min: 5, max: 7 }, seed);
    const a = start();
    times.add(a.end - 3500);
    expect(expire().phase).toBe('freeze');
    act('out', 1);
    expire();
    start();
    expire();
    act('out', 0);
    expect(act('out', 2).scores).toEqual([0, 0, 1]);
    expect(expire().phase).toBe('final');
  }
  expect(times).toEqual(new Set([5000, 6000, 7000]));
});
it('allows the free center in lines and both diagonals, rejects near misses', () => {
  const { start, act, expire } = run({ kind: 'bingo', auto: 5 });
  const s = start();
  expect(act('claim', 0).phase).toBe('playing');
  const card = s.cards[0];
  for (const [p, ids] of [
    ['horizontal', [10, 11, 13, 14]],
    ['vertical', [2, 7, 17, 22]],
    ['diagonal', [0, 6, 18, 24]],
    ['diagonal', [4, 8, 16, 20]],
  ] as const) {
    const calls = ids.map((i) => card[i]);
    expect(winning(card, calls, p)).toBe(true);
    expect(winning(card, calls.slice(1), p)).toBe(false);
  }
  expect(expire().called.length).toBe(1);
});
it('keeps the expected content inventory and ids', () => {
  expect(Object.fromEntries(Object.entries(banks).map(([k, c]) => [k, c.length]))).toEqual({
    henyo: 315,
    bringme: 150,
    charades: 200,
    gameshow: 60,
    monito: 30,
    stopdance: 25,
    trivia: 150,
  });
  const all = Object.values(banks).flat();
  expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
  expect(local('Tao/People/Tawo').ceb).toBe('Tawo');
});
