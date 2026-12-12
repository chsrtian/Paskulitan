import { partyScope } from '@/db/kv';
import type { SqlDatabase } from '@/db/types';

export interface PartyMember {
  id: string;
  name: string;
  createdAt: number;
}

type Row = { id: string; name: string; created_at: number };

export function createPartyRepository(db: SqlDatabase) {
  return {
    async list(): Promise<PartyMember[]> {
      const rows = await db.getAllAsync<Row>(
        'SELECT id, name, created_at FROM party_members WHERE party_id=' + partyScope + ' ORDER BY created_at, rowid',
        [],
      );
      return rows.map((r) => ({ id: r.id, name: r.name, createdAt: r.created_at }));
    },
    async add(members: readonly PartyMember[]): Promise<void> {
      if (members.length === 0) return;
      await db.withTransactionAsync(async () => {
        for (const m of members) {
          await db.runAsync(
            'INSERT INTO party_members (id, name, created_at,party_id) VALUES (?, ?, ?,' + partyScope + ')',
            [m.id, m.name, m.createdAt],
          );
        }
      });
    },
    async rename(id: string, name: string): Promise<void> {
      await db.runAsync('UPDATE party_members SET name = ? WHERE id = ?', [name, id]);
    },
    async remove(id: string): Promise<void> {
      await db.runAsync('DELETE FROM party_members WHERE id = ?', [id]);
    },
  };
}

export type PartyRepository = ReturnType<typeof createPartyRepository>;
