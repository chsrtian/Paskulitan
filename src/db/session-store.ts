import type { GameId, GameSession, GameState } from '@/engine/session';
import { partyScope } from './kv';
import type { SqlDatabase } from './types';

type Row = {
  id: string;
  game_id: string;
  schema_version: number;
  seq: number;
  state_json: string;
  created_at: number;
  updated_at: number;
};

/**
 * Saves in-progress games so a call, a locked screen or the OS killing the app
 * never loses a round. Saves from an older state shape, or unreadable saves, are
 * discarded instead of crashing.
 */
export function createSessionStore(db: SqlDatabase) {
  return {
    async save<S extends GameState>(session: GameSession<S>): Promise<void> {
      await db.runAsync(
        `INSERT INTO game_sessions (id, game_id, schema_version, seq, state_json, created_at, updated_at,party_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ${partyScope})
         ON CONFLICT(id) DO UPDATE SET schema_version = excluded.schema_version, seq = excluded.seq,
           state_json = excluded.state_json, updated_at = excluded.updated_at WHERE excluded.seq >= game_sessions.seq`,
        [
          session.id,
          session.gameId,
          session.schemaVersion,
          session.seq,
          JSON.stringify(session.state),
          session.createdAt,
          session.updatedAt,
        ],
      );
    },

    async loadLatest<S extends GameState>(
      gameId: GameId,
      expectedSchemaVersion: number,
      isValid: (state: unknown) => state is S,
    ): Promise<GameSession<S> | null> {
      const row = await db.getFirstAsync<Row>(
        'SELECT * FROM game_sessions WHERE party_id=' +
          partyScope +
          ' AND game_id = ? ORDER BY updated_at DESC LIMIT 1',
        [gameId],
      );
      if (!row) return null;
      let state: unknown;
      try {
        state = JSON.parse(row.state_json);
      } catch {
        state = undefined;
      }
      if (row.schema_version !== expectedSchemaVersion || !isValid(state)) {
        await this.discard(row.id);
        return null;
      }
      return {
        id: row.id,
        gameId,
        schemaVersion: row.schema_version,
        seq: row.seq,
        state,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    },

    async discard(id: string): Promise<void> {
      await db.runAsync('DELETE FROM game_sessions WHERE id = ?', [id]);
    },
  };
}
