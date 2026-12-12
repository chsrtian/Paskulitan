import type { SqlDatabase } from './types';

export interface Migration {
  version: number;
  name: string;
  sql: string;
}

/**
 * Append-only. Never edit a shipped migration; add a new one.
 * Versions must be contiguous from 1. The schema version is stored in PRAGMA user_version.
 */
export const migrations: Migration[] = [
  {
    version: 1,
    name: 'initial',
    sql: `
      CREATE TABLE kv (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
      CREATE TABLE party_members (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE game_sessions (
        id TEXT PRIMARY KEY NOT NULL,
        game_id TEXT NOT NULL,
        schema_version INTEGER NOT NULL,
        seq INTEGER NOT NULL,
        state_json TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE INDEX game_sessions_by_game ON game_sessions (game_id, updated_at);
      CREATE TABLE raffle_entrants (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE raffle_draws (
        id TEXT PRIMARY KEY NOT NULL,
        entrant_id TEXT NOT NULL,
        entrant_name TEXT NOT NULL,
        prize TEXT NOT NULL,
        seed INTEGER NOT NULL,
        drawn_at INTEGER NOT NULL,
        cleared_at INTEGER
      );
      CREATE INDEX raffle_draws_by_time ON raffle_draws (drawn_at);
    `,
  },
  {
    version: 2,
    name: 'party scopes',
    sql: `
 ALTER TABLE party_members ADD COLUMN party_id TEXT NOT NULL DEFAULT 'home';
 ALTER TABLE raffle_entrants ADD COLUMN party_id TEXT NOT NULL DEFAULT 'home';
 ALTER TABLE raffle_draws ADD COLUMN party_id TEXT NOT NULL DEFAULT 'home';
 ALTER TABLE game_sessions ADD COLUMN party_id TEXT NOT NULL DEFAULT 'home';
 CREATE INDEX sessions_in_party ON game_sessions(party_id,game_id,updated_at);
 `,
  },
];

export class DatabaseTooNewError extends Error {
  constructor(found: number, supported: number) {
    super(`Database schema v${found} is newer than this app supports (v${supported}).`);
    this.name = 'DatabaseTooNewError';
  }
}

export async function migrate(
  db: SqlDatabase,
  list: readonly Migration[] = migrations,
): Promise<{ from: number; to: number }> {
  list.forEach((m, i) => {
    if (m.version !== i + 1) throw new Error(`Migration ${m.name} has version ${m.version}, expected ${i + 1}`);
  });
  const latest = list.length;
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  const from = row?.user_version ?? 0;
  if (from > latest) throw new DatabaseTooNewError(from, latest);

  for (const m of list.slice(from)) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(m.sql);
      await db.execAsync(`PRAGMA user_version = ${m.version}`);
    });
  }
  return { from, to: latest };
}
