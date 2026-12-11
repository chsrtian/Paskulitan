/**
 * Persistence tests run real SQL against Node's built-in SQLite engine.
 * @jest-environment node
 */
import { createPartyRepository } from '@/party/repository';
import { createRaffleRepository } from '@/games/raffle/repository';
import { eligibleEntrants } from '@/games/raffle/logic';
import { createSettingsRepository, defaultSettings } from '@/settings/repository';
import { kvSet } from './kv';
import { DatabaseTooNewError, migrate, migrations, type Migration } from './migrations';
import { createSessionStore } from './session-store';
import { createTestDatabase } from './testing/node-sqlite';

async function freshDb() {
  const db = createTestDatabase();
  await migrate(db);
  return db;
}

describe('migrations', () => {
  it('migrates an empty database to the latest version, once', async () => {
    const db = createTestDatabase();
    expect(await migrate(db)).toEqual({ from: 0, to: migrations.length });
    expect(await migrate(db)).toEqual({ from: migrations.length, to: migrations.length });
    const v = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
    expect(v?.user_version).toBe(migrations.length);
  });

  it('applies only pending migrations, in order', async () => {
    const db = createTestDatabase();
    const v1: Migration = { version: 1, name: 'a', sql: 'CREATE TABLE t (x INTEGER);' };
    const v2: Migration = { version: 2, name: 'b', sql: 'ALTER TABLE t ADD COLUMN y TEXT;' };
    await migrate(db, [v1]);
    await db.runAsync('INSERT INTO t (x) VALUES (?)', [1]);
    expect(await migrate(db, [v1, v2])).toEqual({ from: 1, to: 2 });
    expect(await db.getFirstAsync('SELECT x, y FROM t', [])).toEqual({ x: 1, y: null });
  });

  it('rolls back a failing migration and keeps the old version', async () => {
    const db = createTestDatabase();
    const ok: Migration = { version: 1, name: 'ok', sql: 'CREATE TABLE t (x INTEGER);' };
    const bad: Migration = { version: 2, name: 'bad', sql: 'CREATE TABLE u (x INTEGER); SELECT * FROM missing;' };
    await expect(migrate(db, [ok, bad])).rejects.toThrow();
    const v = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
    expect(v?.user_version).toBe(1);
    const u = await db.getFirstAsync("SELECT name FROM sqlite_master WHERE name = 'u'", []);
    expect(u).toBeNull();
  });

  it('refuses a database from a newer app and rejects gaps', async () => {
    const db = createTestDatabase();
    await db.execAsync('PRAGMA user_version = 99');
    await expect(migrate(db)).rejects.toBeInstanceOf(DatabaseTooNewError);
    await expect(migrate(createTestDatabase(), [{ version: 2, name: 'gap', sql: '' }])).rejects.toThrow('expected 1');
  });
});

describe('raffle repository', () => {
  it('persists entrants, prize, exclusion flag and winner history', async () => {
    const db = await freshDb();
    const repo = createRaffleRepository(db);
    await repo.addEntrants([
      { id: 'a', name: 'Ana', createdAt: 1 },
      { id: 'b', name: 'Ben', createdAt: 2 },
      { id: 'c', name: 'Cora', createdAt: 3 },
    ]);
    await repo.renameEntrant('b', 'Benjie');
    await repo.setPrize('₱1,000 GCash');
    await repo.setExcludePreviousWinners(false);
    await repo.recordDraw({ id: 'd1', entrantId: 'a', entrantName: 'Ana', prize: '₱1,000 GCash', seed: 5, drawnAt: 10 });
    await repo.removeEntrant('a');

    // A new repository on the same database simulates reopening the app.
    const reopened = createRaffleRepository(db);
    expect((await reopened.listEntrants()).map((e) => e.name)).toEqual(['Benjie', 'Cora']);
    expect(await reopened.getPrize()).toBe('₱1,000 GCash');
    expect(await reopened.getExcludePreviousWinners()).toBe(false);
    const [d] = await reopened.listDraws();
    expect(d).toMatchObject({ entrantName: 'Ana', prize: '₱1,000 GCash', clearedAt: null });
  });

  it('defaults to excluding previous winners', async () => {
    const repo = createRaffleRepository(await freshDb());
    expect(await repo.getExcludePreviousWinners()).toBe(true);
    expect(await repo.getPrize()).toBe('');
  });

  it('prevents duplicate winners across reopen, and a new round can be undone', async () => {
    const db = await freshDb();
    const repo = createRaffleRepository(db);
    const entrants = [
      { id: 'a', name: 'Ana', createdAt: 1 },
      { id: 'b', name: 'Ben', createdAt: 2 },
      { id: 'c', name: 'Cora', createdAt: 3 },
    ];
    await repo.addEntrants(entrants);
    await repo.recordDraw({ id: 'd1', entrantId: 'b', entrantName: 'Ben', prize: 'x', seed: 1, drawnAt: 1 });

    const reopened = createRaffleRepository(db);
    const eligible = eligibleEntrants(await reopened.listEntrants(), await reopened.listDraws(), true);
    expect(eligible.map((e) => e.id)).toEqual(['a', 'c']);

    const cleared = await reopened.clearWinners(50);
    expect(cleared).toEqual(['d1']);
    expect(eligibleEntrants(entrants, await reopened.listDraws(), true)).toHaveLength(3);
    expect((await reopened.listDraws())[0].clearedAt).toBe(50); // history is kept

    await reopened.restoreWinners(cleared);
    expect(eligibleEntrants(entrants, await reopened.listDraws(), true).map((e) => e.id)).toEqual(['a', 'c']);
  });
});

describe('party repository', () => {
  it('adds, renames, lists in order and removes', async () => {
    const repo = createPartyRepository(await freshDb());
    await repo.add([
      { id: '1', name: 'Tita Baby', createdAt: 1 },
      { id: '2', name: 'Lolo Ben', createdAt: 2 },
    ]);
    await repo.rename('2', 'Lolo Benny');
    await repo.remove('1');
    expect(await repo.list()).toEqual([{ id: '2', name: 'Lolo Benny', createdAt: 2 }]);
  });
});

describe('settings repository', () => {
  it('returns defaults (Filipino) on first run and persists changes', async () => {
    const db = await freshDb();
    const repo = createSettingsRepository(db);
    expect(await repo.load()).toEqual(defaultSettings);
    expect(defaultSettings.language).toBe('fil');
    await repo.save({ ...defaultSettings, language: 'ceb', soundEnabled: false });
    expect(await createSettingsRepository(db).load()).toMatchObject({ language: 'ceb', soundEnabled: false });
  });

  it('survives corrupted or partial saved settings', async () => {
    const db = await freshDb();
    await kvSet(db, 'settings.v1', '{not json');
    expect(await createSettingsRepository(db).load()).toEqual(defaultSettings);
    await kvSet(db, 'settings.v1', JSON.stringify({ language: 'klingon', hapticsEnabled: false }));
    expect(await createSettingsRepository(db).load()).toEqual({ ...defaultSettings, hapticsEnabled: false });
  });
});

describe('session store', () => {
  type S = { phase: 'idle'; round: number };
  const isS = (v: unknown): v is S => typeof v === 'object' && v !== null && (v as S).phase === 'idle';
  const session = { id: 's1', gameId: 'raffle' as const, seq: 3, schemaVersion: 1, state: { phase: 'idle' as const, round: 2 }, createdAt: 1, updatedAt: 2 };

  it('saves and resumes the latest session', async () => {
    const store = createSessionStore(await freshDb());
    await store.save(session);
    await store.save({ ...session, seq: 4, updatedAt: 3 });
    expect(await store.loadLatest('raffle', 1, isS)).toMatchObject({ seq: 4, state: { round: 2 } });
  });

  it('discards saves from an old schema or with bad data', async () => {
    const db = await freshDb();
    const store = createSessionStore(db);
    await store.save(session);
    expect(await store.loadLatest('raffle', 2, isS)).toBeNull();
    expect(await db.getFirstAsync('SELECT id FROM game_sessions', [])).toBeNull();

    await store.save(session);
    await db.runAsync("UPDATE game_sessions SET state_json = '{broken'", []);
    expect(await store.loadLatest('raffle', 1, isS)).toBeNull();
  });
});
