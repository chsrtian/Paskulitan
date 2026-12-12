import { createRng, shuffle } from '@/engine/rng';
import { banks, type Deck } from './content';
export type Kind = Exclude<Deck, 'monito'> | 'trip' | 'bayong';
export const isMusic = (k: Kind) => k === 'stopdance' || k === 'trip';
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
    rounds: kind === 'bayong' ? 1 : kind === 'trivia' ? 5 : 3,
    rapid: false,
    free: false,
    tracks: [] as string[],
    eliminated: [] as number[],
    target: 100,
    prizes: [] as string[],
    offer: '',
    bargain: true,
    music: isMusic(kind),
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
  scores: number[];
  slots: string[];
  presented: string;
  outcomes: { name: string; gift: string; slot: number; accepted: boolean }[];
  awards: { team: number; contestant: string; answer: number; card: string; turn: number; points: number }[];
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
    | 'strike'
    | 'select'
    | 'undo'
    | 'out'
    | 'freeze'
    | 'track'
    | 'pick'
    | 'offer'
    | 'keep'
    | 'accept'
    | 'finish';
  i?: number;
  text?: string;
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export function placements(scores: number[]) {
  return scores.map((n) => (n > 0 ? ([3, 2, 1][scores.filter((x) => x > n).length] ?? 0) : 0));
}
export const current = (s: Run) =>
  s.kind === 'bayong' || s.kind === 'trip' ? undefined : banks[s.kind].find((c) => c.id === s.card);
export function pool(c: Config) {
  return c.kind === 'bayong' || c.kind === 'trip'
    ? []
    : banks[c.kind].filter((x) => (!c.category || x.category === c.category) && (!c.level || x.difficulty === c.level));
}
export function begin(c: Config, seed: number): Run {
  const n = c.names.length,
    k = c.kind,
    rng = createRng(seed);
  if (
    ['monito', 'bingo'].includes(k) ||
    !n ||
    c.names.some((x) => !x.trim()) ||
    new Set(c.names.map((x) => x.trim().toLowerCase())).size !== n ||
    ((k === 'trip' || (k === 'stopdance' && !c.free)) && n < 2) ||
    (k === 'gameshow' && n !== 2) ||
    ![c.seconds, c.target].every(Number.isSafeInteger) ||
    (k === 'bayong' && (c.prizes.length < c.rounds + 2 || c.prizes.some((x) => !x.trim()))) ||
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
  if (k !== 'trip' && k !== 'bayong' && !deck.length) throw Error('Empty deck');
  const turns = ['henyo', 'charades', 'trivia'].includes(k) ? n : 1;
  return {
    ...c,
    seed,
    phase: k === 'bayong' ? 'playing' : 'ready',
    revision: 0,
    lock: 0,
    paused: false,
    end: 0,
    left: 0,
    turn: 0,
    total: c.rounds * turns,
    deck,
    card: deck[0] ?? '',
    order: shuffle(range(4), rng),
    slots: k === 'bayong' ? shuffle(c.prizes, rng) : [],
    outcomes: [],
    presented: '',
    scores: range(n).map(() => (isMusic(k) && !c.free ? 1 : 0)),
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
        roundsPlayed: s.phase === 'review' || s.phase === 'ready' ? s.roundsPlayed : record(patch),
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
    if (ready && (k === 'gameshow' ? Math.max(...s.scores) >= s.target : turn >= s.total)) return final();
    let deck = s.deck.slice(1);
    if (!deck.length) {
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
  if (t === 'finish' && s.paused) return final({ ids: [], ...(isMusic(k) ? { scores: s.scores.map(() => 0) } : {}) });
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
      {
        paused: true,
        phase: isMusic(k) && s.phase === 'playing' ? 'ready' : s.phase,
        left: Math.max(0, s.end - now),
        end: 0,
      },
      'game.pause',
    );
  }
  if (k === 'bayong') {
    if (s.phase === 'review') {
      if (t !== 'next') return s;
      if (s.turn + 1 >= s.total) return final();
      const slots = s.slots.filter((_, j) => s.outcomes.at(-1)?.accepted || j !== s.chosen);
      return change(
        { turn: s.turn + 1, slots: shuffle(slots, rng), chosen: -1, presented: '', phase: 'playing' },
        'game.start',
      );
    }
    if (s.chosen < 0) return t === 'pick' && Number.isInteger(i) && s.slots[i] ? change({ chosen: i }, 'gift.open') : s;
    if (s.bargain && t === 'offer' && a.text?.trim()) return change({ presented: a.text.trim() }, 'gift.open');
    const accepted = t === 'accept';
    if (t !== 'keep' && !(accepted && s.bargain && s.presented)) return s;
    const outcome = { name: s.names[side], gift: accepted ? s.presented : s.slots[s.chosen], slot: s.chosen, accepted };
    return review({ outcomes: [...s.outcomes, outcome] }, 'winner.reveal');
  }
  if (isMusic(k)) {
    const left = s.scores.filter(Boolean).length;
    if (t === 'track' && i >= 0 && i < s.tracks.length) return change({ track: i }, 'ui.confirm');
    if (t === 'finish' && (k !== 'trip' || left === 1))
      return final(!s.free && left === 1 ? {} : { ids: [], scores: s.scores.map(() => 0) });
    if (
      t === 'start' &&
      s.phase !== 'playing' &&
      (s.free || left > 1) &&
      (k !== 'trip' || s.phase !== 'freeze' || s.eliminated.length === 1)
    ) {
      const next = s.phase === 'freeze';
      return change(
        {
          phase: 'playing',
          end: 0,
          turn: s.turn + Number(next),
          card: s.deck.length ? s.deck[(s.turn + Number(next)) % s.deck.length] : '',
          eliminated: [],
          roundsPlayed: next ? record({}) : s.roundsPlayed,
        },
        'game.start',
      );
    }
    if (s.phase === 'playing' && t === 'freeze') return change({ phase: 'freeze' }, 'dance.freeze');
    if (s.phase !== 'freeze' || s.free) return s;
    if (t === 'out' && (k !== 'trip' || !s.eliminated.length) && s.scores[i] && left > 1)
      return change({ scores: points(i, -1), eliminated: [...s.eliminated, i] }, 'ui.confirm');
    const last = s.eliminated.at(-1);
    if (t === 'undo' && last !== undefined)
      return change({ scores: points(last), eliminated: s.eliminated.slice(0, -1) }, 'ui.confirm');
    return s;
  }
  if (k === 'gameshow' && t === 'undo' && !s.paused) {
    const last = s.awards.at(-1);
    if (!last || now < s.lock || (s.phase !== 'playing' && s.phase !== 'review')) return s;
    const awards = s.awards.slice(0, -1);
    return change(
      {
        phase: 'playing',
        chosen: last.team,
        awards,
        card: last.card,
        turn: last.turn,
        deck: last.turn === s.turn ? s.deck : [last.card, ...s.deck],
        revealed: awards.filter((x) => x.turn === last.turn).map((x) => x.answer),
        scores: points(last.team, -last.points),
        roundsPlayed: s.roundsPlayed.filter((r) => r.turn < last.turn),
        lock: now + 250,
      },
      'ui.confirm',
    );
  }
  if (s.phase === 'review') return t === 'next' ? advance(true) : s;
  if (s.phase === 'ready') return t === 'start' ? change({ phase: 'count', end: until(3) }, 'round.start') : s;
  if (s.phase === 'count') {
    if (!due || t !== 'time') return s;
    const seconds = k === 'gameshow' ? 0 : s.seconds;
    return change({ phase: 'playing', end: until(seconds), lock: now + 200 }, 'game.start');
  }
  if (due) return review({ log: log('?') });
  if (now < s.lock) return s;
  if (k === 'gameshow') {
    if (t === 'select' && (i === 0 || i === 1)) return change({ chosen: i }, 'ui.confirm');
    const team = s.chosen;
    if (team < 0) return s;
    if (t === 'strike') return change({}, 'show.strike');
    const card = current(s)!;
    if (t !== 'hit' || !Number.isInteger(i) || !card.answers[i] || s.revealed.includes(i)) return s;
    const value = card.points[i],
      scores = points(team, value),
      revealed = [...s.revealed, i];
    const award = {
      team,
      contestant: s.ids[team] ?? String(team),
      answer: i,
      card: s.card,
      turn: s.turn,
      points: value,
    };
    const patch = { scores, revealed, awards: [...s.awards, award], lock: now + 220 };
    return scores[team] >= s.target || revealed.length === card.answers.length
      ? review(patch, 'score.increase')
      : change(patch, 'score.increase');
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
