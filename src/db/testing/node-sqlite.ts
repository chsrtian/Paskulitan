/**
 * Test-only adapter: runs repositories against Node's built-in SQLite (real SQL, no device).
 * Never imported by app code.
 */
import { DatabaseSync } from 'node:sqlite';

import type { SqlDatabase, SqlValue } from '../types';

export function createTestDatabase(): SqlDatabase & { close(): void } {
  const db = new DatabaseSync(':memory:');
  let depth = 0;
  return {
    async execAsync(source) {
      db.exec(source);
    },
    async runAsync(source, params: SqlValue[]) {
      const r = db.prepare(source).run(...params);
      return { changes: Number(r.changes) };
    },
    async getAllAsync<T>(source: string, params: SqlValue[]) {
      return db.prepare(source).all(...params) as T[];
    },
    async getFirstAsync<T>(source: string, params: SqlValue[]) {
      return (db.prepare(source).get(...params) as T | undefined) ?? null;
    },
    async withTransactionAsync(task) {
      if (depth > 0) return task();
      depth++;
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      } finally {
        depth--;
      }
    },
    close: () => db.close(),
  };
}
