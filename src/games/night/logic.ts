import { createRng, shuffle, type Rng } from '@/engine/rng';
import { banks, type Deck } from './content';
export type Kind = Deck | 'bingo';
export const patterns = ['horizontal', 'vertical', 'diagonal', 'blackout'] as const;
type Pattern = (typeof patterns)[number];
export function options(kind: Kind) {
  return {
    kind,
    names: ['Parol', 'Capiz'],
    ids: [] as string[],
    colors: ['sili', 'dahon'] as ('sili' | 'dahon' | 'parol' | 'capiz')[],
    party: '',
    team: false,
    category: '',
    level: 0,
    seconds: kind === 'trivia' ? 20 : kind === 'bringme' ? 30 : 60,
    rounds: kind === 'trivia' ? 5 : 3,
    rapid: false,
    free:false,
    tracks:[] as string[],
    eliminated:[] as number[],
    target: 100,
    pattern: 'horizontal' as Pattern,
    auto: 0,
    budget: '300',
    theme: '',
    music: kind === 'stopdance',
    voice: false,
    moves: true,
    track: 0,
  };
}
export type Config = ReturnType<typeof options>;
type Phase = 'ready' | 'count' | 'playing' | 'freeze' | 'private' | 'review' | 'final';
export type Event =
  | 'game.start'
  | 'round.start'
  | 'answer.correct'
  | 'answer.pass'
  | 'answer.incorrect'
  | 'show.strike'
  | 'round.complete'
  | 'winner.reveal'
  | 'game.pause'
  | 'game.resume'
  | 'gift.open'
  | 'dance.freeze'
  | 'ball.call'
  | 'score.increase'
  | 'ui.confirm';
export interface Run extends Config {
  phase: Phase;
  paused: boolean;
  left: number;
  end: number;
  seed: number;
  turn: number;
  total: number;
  deck: string[];
  card: string;
  order: number[];
  pairs: number[];
  scores: number[];
  called: number[];
  balls: number[];
  cards: number[][];
  awards: { team:number; contestant:string; answer:number; card:string; turn:number; points:number }[];
  revealed: number[];

  chosen: number;
  log: { id: string; result: string }[];
  roundsPlayed: { turn: number; scores: number[]; card: string }[];
  event: Event;
  revision: number;
  lock: number;
}
export type Action = {
  type:
    | 'start'
    | 'time'
    | 'pause'
    | 'resume'
    | 'next'
    | 'hit'
    | 'pass'
    | 'penalty'
    | 'strike' | 'select' | 'undo'
    | 'out' | 'freeze' | 'track'
    | 'open'
    | 'close'
    | 'call'
    | 'claim'
    | 'finish';
  i?: number;
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const ball = (n: number) => 'BINGO'[Math.floor((n - 1) / 15)] + ' ' + n;
export function placements(scores: number[]) {
  return scores.map((n) => (n > 0 ? ([3, 2, 1][scores.filter((x) => x > n).length] ?? 0) : 0));
}
function deal(rng: Rng) {
  const columns = range(5).map((i) =>
    shuffle(
      range(15).map((j) => i * 15 + j + 1),
      rng,
    ),
  );
  return range(25).map((i) => (i === 12 ? 0 : columns[i % 5][Math.floor(i / 5)]));
}
export function winning(card: number[], called: number[], p: Pattern) {
  const marked = (i: number) => i === 12 || called.includes(card[i]);
  const line = range(5);
  if (p === 'blackout') return card.every((_, i) => marked(i));
  if (p === 'diagonal') return line.every((i) => marked(6 * i)) || line.every((i) => marked(4 + 4 * i));
  return line.some((i) => line.every((j) => marked(p === 'horizontal' ? 5 * i + j : 5 * j + i)));
}
// Uniform rejection sampling. Bound even a degenerate random stream and repair only as a last resort.
function gifts(n: number, rng: Rng) {
  for (let attempt = 0; attempt < 48; attempt++) {
    const permutation = shuffle(range(n), rng);
    if (permutation.every((value, i) => value !== i)) return permutation;
  }
  const a = shuffle(range(n), rng),
    fixed = a.filter((v, i) => v === i);
  if (fixed.length === 1) {
    const x = fixed[0],
      y = (x + 1 + rng.int(n - 1)) % n;
    [a[x], a[y]] = [a[y], a[x]];
  } else fixed.forEach((v, i) => (a[v] = fixed[(i + 1) % fixed.length]));
  return a;
}
export const current = (s: Run) => (s.kind === 'bingo' ? undefined : banks[s.kind].find((c) => c.id === s.card));
export function pool(c: Config) {
  return c.kind === 'bingo'
    ? []
    : banks[c.kind].filter((x) => (!c.category || x.category === c.category) && (!c.level || x.difficulty === c.level));
}
export function begin(c: Config, seed: number): Run {
  const n = c.names.length,
    k = c.kind,
    rng = createRng(seed);
  if (
    !n ||
    c.names.some((x) => !x.trim()) ||
    new Set(c.names.map((x) => x.trim().toLowerCase())).size !== n ||
    ((k==='monito'||(k==='stopdance'&&!c.free)) && n<2) ||
    (k === 'gameshow' && n !== 2) ||
    ![c.seconds, c.auto, c.target].every(Number.isSafeInteger) ||
    !patterns.includes(c.pattern) ||
    c.auto < 0 ||
    c.target < 1 ||


    !Number.isInteger(c.rounds) ||
    c.rounds < 1 ||
    c.seconds < 0 ||
    (!c.seconds && ['henyo', 'charades', 'bringme'].includes(k))
  )
    throw Error('Invalid configuration');
  const deck = shuffle(
    pool(c).map((x) => x.id),
    rng,
  );
  if (k !== 'bingo' && !deck.length) throw Error('Empty deck');
  const turns = ['henyo', 'charades', 'trivia'].includes(k) ? n : 1;
  return {
    ...c,
    seed,
    phase: 'ready',
    revision: 0,
    lock: 0,
    paused: false,
    end: 0,
    left: 0,
    turn: 0,
    total: k === 'monito' ? n : c.rounds * turns,
    deck,
    card: deck[0] ?? '',
    order: shuffle(range(4), rng),
    pairs: k === 'monito' ? gifts(n, rng) : [],
    scores: range(n).map(() => (k === 'stopdance'&&!c.free ? 1 : 0)),
    called: [],
    balls:
      k === 'bingo'
        ? shuffle(
            range(75).map((i) => i + 1),
            rng,
          )
        : [],
    cards: k === 'bingo' ? range(n).map(() => deal(rng)) : [],
    awards: [],
    revealed: [],

    chosen: -1,
    log: [],
    roundsPlayed: [],
    event: 'game.start',
  };
}
export function step(s: Run, a: Action, now: number): Run {
  const k = s.kind,
    n = s.names.length,
    side = s.turn % n,
    i = a.i ?? -1,
    t = a.type;
  const change = (patch: Partial<Run>, event: Event): Run => ({ ...s, revision: s.revision + 1, event, ...patch });
  const record = (patch: Partial<Run>) => [
    ...s.roundsPlayed,
    { turn: s.turn, scores: patch.scores ?? s.scores, card: s.card },
  ];
  const final = (patch: Partial<Run> = {}) =>
    change(
      {
        roundsPlayed: s.phase === 'review' || s.phase === 'ready' || k === 'monito' ? s.roundsPlayed : record(patch),
        ...patch,
        phase: 'final',
        end: 0,
        paused: false,
      },
      'winner.reveal',
    );
  const review = (patch: Partial<Run>, event: Event = 'round.complete') =>
    change({ roundsPlayed: record(patch), ...patch, phase: 'review', end: 0 }, event);
  const due = s.end > 0 && now >= s.end;
  const rng = createRng(s.seed + Math.imul(7919, s.revision + 1));
  const until = (seconds: number) => (seconds ? now + seconds * 1000 : 0);
  const points = (at: number, by = 1) => s.scores.map((v, j) => (j === at ? v + by : v));
  const log = (result: string) => [...s.log, { id: s.card, result }];
  function advance(ready: boolean) {
    const turn = s.turn + Number(ready);
    if (ready && (k==='gameshow' ? Math.max(...s.scores)>=s.target : turn >= s.total)) return final();
    let deck = s.deck.slice(1);
    if (!deck.length && k !== 'bingo') {
      deck = shuffle(
        pool(s).map((c) => c.id),
        rng,
      );
      if (deck.length > 1 && deck[0] === s.card) deck.push(deck.shift()!);
    }
    return change(
      {
        turn,
        deck,
        card: deck[0] ?? '',
        order: shuffle(range(4), rng),
        ...(ready ? { phase: 'ready', chosen: -1, revealed: [], log: [], end: 0 } : {}),
        lock: now + 300,
      },
      ready ? 'game.start' : 'answer.pass',
    );
  }
  if (s.phase === 'final') return s;
  if (t === 'finish' && s.paused && k !== 'monito') return final({ ids: [] });
  if (s.paused)
    return t === 'resume'
      ? change({ paused: false, end: s.left ? now + s.left : 0, lock: now + 250 }, 'game.resume')
      : s;
  if (t === 'pause') {
    if (due) {
      const expired = step(s, { type: 'time' }, now);
      if (expired !== s) return step(expired, a, now);
    }
    return change(
      { paused: true, phase:k==='stopdance'&&s.phase==='playing'?'ready':s.phase === 'private' ? 'playing' : s.phase, left: Math.max(0, s.end - now), end: 0 },
      'game.pause',
    );
  }
  if(k==='stopdance'){
    const left=s.scores.filter(Boolean).length;
    if(t==='track'&&i>=0&&i<s.tracks.length)return change({track:i},'ui.confirm');
    if(t==='finish')return final(!s.free&&left===1?{}:{ids:[],scores:s.scores.map(()=>0)});
    if(t==='start' && s.phase!=='playing' && (s.free||left>1)){
      const next=s.phase==='freeze';
      return change({phase:'playing',end:0,turn:s.turn+Number(next),
       card:s.deck[(s.turn+Number(next))%s.deck.length], eliminated:[],
       roundsPlayed:next?record({}):s.roundsPlayed},'game.start');
    }
    if(s.phase==='playing'&&t==='freeze')return change({phase:'freeze'},'dance.freeze');
    if(s.phase!=='freeze'||s.free)return s;
    if(t==='out' && s.scores[i] && left>1)
      return change({scores:points(i,-1),eliminated:[...s.eliminated,i]},'ui.confirm');
    const last=s.eliminated.at(-1);
    if(t==='undo' && last!==undefined)
      return change({scores:points(last),eliminated:s.eliminated.slice(0,-1)},'ui.confirm');
    return s;
  }
  if(k==='gameshow' && t==='undo' && !s.paused){
    const last=s.awards.at(-1);
    if(!last || last.turn!==s.turn || now<s.lock) return s;
    return change({phase:'playing',chosen:last.team,awards:s.awards.slice(0,-1),
      revealed:s.revealed.filter(v=>v!==last.answer),scores:points(last.team,-last.points),
      roundsPlayed:s.roundsPlayed.filter(r=>r.turn!==s.turn),lock:now+250},'ui.confirm');
  }
  if (s.phase === 'review') return t === 'next' ? advance(true) : s;
  if (s.phase === 'ready') return t === 'start' ? change({ phase: 'count', end: until(3) }, 'round.start') : s;
  if (s.phase === 'count') {
    if (!due || t !== 'time') return s;
    const seconds =
      k === 'bingo'
          ? s.auto
          : ['monito', 'gameshow'].includes(k)
            ? 0
            : s.seconds;
    return change({ phase: 'playing', end: until(seconds), lock: now + 200 }, 'game.start');
  }
  if (k === 'monito') {
    if (s.phase === 'playing' && t === 'open' && now >= s.lock) return change({ phase: 'private' }, 'gift.open');
    if (s.phase === 'private' && t === 'close')
      return s.turn + 1 >= n ? final() : change({ turn: s.turn + 1, phase: 'playing', lock: now + 650 }, 'ui.confirm');
    return s;
  }
  if (k === 'bingo') {
    if (t === 'claim' && s.cards[i])
      return winning(s.cards[i], s.called, s.pattern) ? final({ scores: points(i) }) : change({}, 'answer.incorrect');
    if ((due || (t === 'call' && now >= s.lock)) && s.balls.length)
      return change(
        {
          called: [...s.called, s.balls[0]],
          balls: s.balls.slice(1),
          lock: now + 350,
          end: s.balls.length > 1 ? until(s.auto) : 0,
        },
        'ball.call',
      );
    return s;
  }
  if (due) return review({ log: log('?') });
  if (now < s.lock) return s;
  if (k === 'gameshow') {
    if(t==='select' && (i===0||i===1)) return change({chosen:i},'ui.confirm');
    const team=s.chosen;
    if(team<0) return s;
    if(t==='strike')return change({},'show.strike');
    const card=current(s)!;
    if(t!=='hit'||!Number.isInteger(i)||!card.answers[i]||s.revealed.includes(i))return s;
    const value=card.points[i],scores=points(team,value),revealed=[...s.revealed,i];
    const award={team,contestant:s.ids[team]??String(team),answer:i,card:s.card,turn:s.turn,points:value};
    const patch={scores,revealed,awards:[...s.awards,award],lock:now+220};
    return scores[team]>=s.target||revealed.length===card.answers.length
      ? review(patch,'score.increase'):change(patch,'score.increase');
  }
  if (k === 'trivia')
    return t === 'hit' && s.order.includes(i)
      ? review({ chosen: i, scores: points(side, i === 0 ? 1 : 0) }, i === 0 ? 'answer.correct' : 'answer.incorrect')
      : s;
  if (t === 'penalty' && k === 'henyo')
    return s.end - now <= 5000
      ? review({ log: log('?') })
      : change({ end: s.end - 5000, lock: now + 300 }, 'answer.incorrect');
  if (t !== 'hit' && t !== 'pass') return s;
  if (k === 'bringme' && t === 'hit' && (i < 0 || i >= n)) return s;
  const hit = t === 'hit',
    patch = {
      scores: hit ? points(k === 'bringme' ? i : side) : s.scores,
      log: log(hit ? '✓' : '↷'),
      chosen: hit ? (k === 'bringme' ? i : side) : -1,
    };
  const event = hit ? 'answer.correct' : 'answer.pass';
  if ((k === 'henyo' && !s.rapid) || (k === 'bringme' && hit)) return review(patch, event);
  return { ...advance(false), ...patch, event };
}
