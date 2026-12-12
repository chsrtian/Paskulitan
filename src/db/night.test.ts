/** @jest-environment node */
import { createTestDatabase } from './testing/node-sqlite';
import { createSessionStore } from './session-store';
import { migrate } from './migrations';
import { begin, options, step } from '@/games/night/logic';
import { createPartyRepository } from '@/party/repository';
import { newParty, nightRepository, table, assign } from '@/party/night';
import { createRaffleRepository } from '@/games/raffle/repository';
import { gameStrings } from '@/i18n/night';
it('recovers a paused game and counts only the latest completed row per session', async () => {
  const db = createTestDatabase();
  await migrate(db);
  const sessions = createSessionStore(db),
    host = nightRepository(db);
  const party = newParty('p');
  party.prizes = ['Bayong'];
  await host.save([party]);
  expect((await host.list())[0].prizes).toEqual(['Bayong']);
  const state = begin({ ...options('henyo'), ids: ['a', 'b'], party: 'p', team: true }, 45);
  const count = step(state, { type: 'start' }, 0);
  const pause = step(count, { type: 'pause' }, 1200);
  const save = { gameId: state.kind, id: 'a', createdAt: 0, updatedAt: 1200, seq: 1, state: pause, schemaVersion: 2 };
  await sessions.save(save);
  const loaded = await sessions.loadLatest(state.kind, 2, (v): v is typeof pause => !!v);
  expect(loaded?.state.left).toBe(1800);
  const finish = { ...save, seq: 2, state: { ...pause, phase: 'final' as const, scores: [120, 40] } };
  await sessions.save(finish);
  await sessions.save(finish);
  await sessions.save(save);
  await sessions.save({ ...finish, id: 'b', state: { ...finish.state, kind: 'charades', scores: [1, 3] } });
  await sessions.save({ ...finish, id: 'c', state: { ...finish.state, team: false } });
  const h = await host.history('p');
  expect(h).toHaveLength(3);
  expect(table(h, true).map((x) => x.points)).toEqual([5, 5]);
  expect(table(h, false).map((x) => x.points)).toEqual([3, 2]);
  const raffle = createRaffleRepository(db);
  await raffle.setPrize(party.prizes[0]);
  expect(await raffle.getPrize()).toBe('Bayong');
});
it('preserves Phase 1 guests and prizes when the host switches party', async () => {
  const db = createTestDatabase();
  await migrate(db);
  const roster = createPartyRepository(db),
    raffle = createRaffleRepository(db),
    host = nightRepository(db);
  await roster.add([{ id: 'a', name: 'Ana', createdAt: 1 }]);
  await raffle.setPrize('Bag');
  await raffle.addEntrants([{ id: 'a', name: 'Ana', createdAt: 1 }]);
  await host.save([newParty('p')]);
  expect(await roster.list()).toEqual([]);
  expect(await raffle.getPrize()).toBe('');
  expect(await raffle.listEntrants()).toEqual([]);
  await host.save([newParty('home')]);
  expect((await roster.list())[0].name).toBe('Ana');
  expect(await raffle.getPrize()).toBe('Bag');
});
it('assigns balanced teams deterministically', () => {
  const ids = ['a', 'b', 'c', 'd', 'e'];
  expect(assign(ids, 2, 30)).toEqual(assign(ids, 2, 30));
  expect(Object.values(assign(ids, 2, 30)).sort()).toEqual([0, 0, 0, 1, 1]);
});
it('has all three languages for every game label', () => {
  for (const value of Object.values(gameStrings)) expect(value.split('/').filter((x) => x.trim())).toHaveLength(3);
});

it('opens v2 sessions without disclosing archived gift pairs or losing Bingo totals', async () => {
  const db = createTestDatabase();
  await migrate(db);
  const payload = {
    names: ['A', 'B'],
    ids: ['a', 'b'],
    team: false,
    party: 'home',
    scores: [0, 1],
    phase: 'final',
    pairs: [1, 0],
  };
  for (const kind of ['monito', 'bingo'])
    await db.runAsync(
      'INSERT INTO game_sessions (id,game_id,schema_version,seq,state_json,created_at,updated_at,party_id) VALUES (?,?,2,1,?,1,1,?)',
      [kind, kind, JSON.stringify({ ...payload, kind }), 'home'],
    );
  await migrate(db);
  const rows = await nightRepository(db).history('home');
  expect(rows.every((x) => x.archived)).toBe(true);
  expect(rows.find((x) => x.kind === 'monito')).not.toHaveProperty('pairs');
  expect(table(rows, false).find((x) => x.name === 'B')?.points).toBe(3);
  expect(
    (await db.getFirstAsync<{ state_json: string }>("SELECT state_json FROM game_sessions WHERE id='monito'", []))
      ?.state_json,
  ).toContain('"pairs":[1,0]');
});

it('commits the Game Show champion once after a concealed pause and correction', async () => {
  const db = createTestDatabase();
  await migrate(db);
  const host = nightRepository(db),
    sessions = createSessionStore(db);
  let state = begin({ ...options('gameshow'), party: 'home', team: true, ids: ['team0', 'team1'] }, 101);
  let time = 0;
  function act(type: import('@/games/night/logic').Action['type'], i?: number) {
    time += 3100;
    state = step(state, { type, i }, time);
  }
  const save = () =>
    sessions.save({
      id: 'match',
      gameId: 'gameshow',
      state,
      seq: state.revision,
      createdAt: 1,
      updatedAt: time,
      schemaVersion: 2,
    });
  act('start');
  act('time');
  act('select', 1);
  act('hit', 0);
  act('pause');
  await save();
  const restored = await sessions.loadLatest('gameshow', 2, (x): x is typeof state => !!x);
  state = restored!.state;
  expect(state.awards[0].contestant).toBe('team1');
  act('resume');
  act('undo');
  act('select', 0);
  for (let i = 0; i < 8; i++) act('hit', i);
  expect(state.phase).toBe('review');
  await save();
  expect(table(await host.history('home'), true)).toEqual([]);
  act('next');
  await save();
  await save();
  const rows = await host.history('home');
  expect(rows).toHaveLength(1);
  expect(rows[0].scores).toEqual([100, 0]);
  expect(table(rows, true)[0]).toEqual({ name: 'Parol', points: 3 });
});
