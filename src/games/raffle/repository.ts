import { kvGet, kvSet, partyScope } from '@/db/kv';
import type { SqlDatabase } from '@/db/types';
import type { Draw, Entrant } from './logic';

type EntrantRow = { id: string; name: string; created_at: number };
type DrawRow = {
  id: string;
  entrant_id: string;
  entrant_name: string;
  prize: string;
  seed: number;
  drawn_at: number;
  cleared_at: number | null;
};

const toEntrant = (r: EntrantRow): Entrant => ({ id: r.id, name: r.name, createdAt: r.created_at });
const toDraw = (r: DrawRow): Draw => ({
  id: r.id,
  entrantId: r.entrant_id,
  entrantName: r.entrant_name,
  prize: r.prize,
  seed: r.seed,
  drawnAt: r.drawn_at,
  clearedAt: r.cleared_at,
});

const PRIZE_KEY = 'raffle.prize';
const EXCLUDE_KEY = 'raffle.excludePreviousWinners';

export function createRaffleRepository(db: SqlDatabase) {
  const key = async (k: string) => {
    const r = await db.getFirstAsync<{ id: string }>('SELECT ' + partyScope + ' AS id', []);
    return r?.id === 'home' ? k : k + '.' + r?.id;
  };
  return {
    async listEntrants(): Promise<Entrant[]> {
      const rows = await db.getAllAsync<EntrantRow>(
        'SELECT id, name, created_at FROM raffle_entrants WHERE party_id=' + partyScope + ' ORDER BY created_at, rowid',
        [],
      );
      return rows.map(toEntrant);
    },

    async addEntrants(entrants: readonly Entrant[]): Promise<void> {
      if (entrants.length === 0) return;
      await db.withTransactionAsync(async () => {
        for (const e of entrants) {
          await db.runAsync(
            'INSERT INTO raffle_entrants (id, name, created_at,party_id) VALUES (?, ?, ?,' + partyScope + ')',
            [e.id, e.name, e.createdAt],
          );
        }
      });
    },

    async renameEntrant(id: string, name: string): Promise<void> {
      await db.runAsync('UPDATE raffle_entrants SET name = ? WHERE id = ?', [name, id]);
    },

    /** History keeps the winner's name snapshot, so removing an entrant never rewrites past draws. */
    async clearAll() {
      await db.runAsync('DELETE FROM raffle_entrants WHERE party_id=' + partyScope, []);
    },
    async removeEntrant(id: string): Promise<void> {
      await db.runAsync('DELETE FROM raffle_entrants WHERE id = ?', [id]);
    },

    async listDraws(): Promise<Draw[]> {
      const rows = await db.getAllAsync<DrawRow>(
        'SELECT * FROM raffle_draws WHERE party_id=' + partyScope + ' ORDER BY drawn_at DESC, rowid DESC',
        [],
      );
      return rows.map(toDraw);
    },

    async recordDraw(draw: Omit<Draw, 'clearedAt'>): Promise<void> {
      await db.runAsync(
        `INSERT INTO raffle_draws (id, entrant_id, entrant_name, prize, seed, drawn_at, cleared_at,party_id)
         VALUES (?, ?, ?, ?, ?, ?, NULL,${partyScope})`,
        [draw.id, draw.entrantId, draw.entrantName, draw.prize, draw.seed, draw.drawnAt],
      );
    },

    /** Starts a new round. Returns the ids it cleared so the action can be undone. */
    async clearWinners(now: number): Promise<string[]> {
      const rows = await db.getAllAsync<{ id: string }>(
        'SELECT id FROM raffle_draws WHERE party_id=' + partyScope + ' AND cleared_at IS NULL',
        [],
      );
      await db.runAsync(
        'UPDATE raffle_draws SET cleared_at = ? WHERE party_id=' + partyScope + ' AND cleared_at IS NULL',
        [now],
      );
      return rows.map((r) => r.id);
    },

    async restoreWinners(ids: readonly string[]): Promise<void> {
      await db.withTransactionAsync(async () => {
        for (const id of ids) await db.runAsync('UPDATE raffle_draws SET cleared_at = NULL WHERE id = ?', [id]);
      });
    },

    async getPrize(): Promise<string> {
      return (await kvGet(db, await key(PRIZE_KEY))) ?? '';
    },

    async setPrize(prize: string): Promise<void> {
      await kvSet(db, await key(PRIZE_KEY), prize);
    },

    async getExcludePreviousWinners(): Promise<boolean> {
      return (await kvGet(db, await key(EXCLUDE_KEY))) !== 'false';
    },

    async setExcludePreviousWinners(value: boolean): Promise<void> {
      await kvSet(db, await key(EXCLUDE_KEY), String(value));
    },
  };
}

export type RaffleRepository = ReturnType<typeof createRaffleRepository>;
