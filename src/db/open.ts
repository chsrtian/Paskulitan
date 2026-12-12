import type { SQLiteDatabase } from 'expo-sqlite';
import { useMemo } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { createRaffleRepository } from '@/games/raffle/repository';
import { nightRepository } from '@/party/night';
import { createPartyRepository } from '@/party/repository';
import { createSettingsRepository } from '@/settings/repository';
import { migrate } from './migrations';
import { createSessionStore } from './session-store';
import type { SqlDatabase } from './types';

export const DATABASE_NAME = 'paskulitan.db';

/** Runs once when the database opens, before any screen reads from it. */
export async function initDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL');
  await migrate(db as unknown as SqlDatabase);
}

export function useRepositories() {
  const sqlite = useSQLiteContext();
  return useMemo(() => {
    // expo-sqlite's database satisfies our narrower interface; see db/types.ts.
    const db = sqlite as unknown as SqlDatabase;
    return {
      raffle: createRaffleRepository(db),
      party: createPartyRepository(db), night: nightRepository(db),
      settings: createSettingsRepository(db),
      sessions: createSessionStore(db),
    };
  }, [sqlite]);
}
