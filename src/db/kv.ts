import type { SqlDatabase } from './types';

export const partyScope = "COALESCE((SELECT json_extract(value,'$[0].id') FROM kv WHERE key='host.v1' AND json_valid(value)),'home')";
export async function kvGet(db: SqlDatabase, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', [key]);
  return row?.value ?? null;
}

export async function kvSet(db: SqlDatabase, key: string, value: string): Promise<void> {
  await db.runAsync(
    'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, value],
  );
}

/** Reads JSON; returns `fallback` when missing or unreadable. Never throws on bad data. */
export async function kvGetJson<T>(db: SqlDatabase, key: string, fallback: T): Promise<T> {
  const raw = await kvGet(db, key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function kvSetJson(db: SqlDatabase, key: string, value: unknown): Promise<void> {
  await kvSet(db, key, JSON.stringify(value));
}
