import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useRepositories } from '@/db/open';
import { newId } from '@/engine/seed';
import { eligibleEntrants, parseNames, partitionNewNames, type Draw, type Entrant } from './logic';

interface RaffleStore {
  ready: boolean;
  entrants: Entrant[];
  draws: Draw[];
  prize: string;
  excludePreviousWinners: boolean;
  eligible: Entrant[];
  activeWinnerCount: number;
  addNames(input: string | readonly string[]): Promise<{ added: string[]; duplicates: string[] }>;
  renameEntrant(id: string, name: string): Promise<'ok' | 'duplicate'>;
  /** Returns an undo function. */
  clearAll(): Promise<void>;
  removeEntrant(id: string): Promise<() => Promise<void>>;
  setPrize(prize: string): Promise<void>;
  setExcludePreviousWinners(value: boolean): Promise<void>;
  recordDraw(draw: Omit<Draw, 'clearedAt'>): Promise<void>;
  /** Clears current winners so everyone is eligible again. Returns an undo function. */
  startNewRound(): Promise<() => Promise<void>>;
}

const Ctx = createContext<RaffleStore | null>(null);

/**
 * Screen-level store for the raffle. Every change is written to SQLite first and then
 * re-read, so what the screen shows is always what is saved.
 */
export function RaffleProvider({ children }: { children: ReactNode }) {
  const { raffle } = useRepositories();
  const [ready, setReady] = useState(false);
  const [entrants, setEntrants] = useState<Entrant[]>([]);
  const [draws, setDraws] = useState<Draw[]>([]);
  const [prize, setPrizeState] = useState('');
  const [exclude, setExclude] = useState(true);

  const load = useCallback(
    () =>
      Promise.all([raffle.listEntrants(), raffle.listDraws(), raffle.getPrize(), raffle.getExcludePreviousWinners()]),
    [raffle],
  );

  const apply = useCallback(([e, d, p, x]: Awaited<ReturnType<typeof load>>) => {
    setEntrants(e);
    setDraws(d);
    setPrizeState(p);
    setExclude(x);
    setReady(true);
  }, []);

  const reload = useCallback(async () => apply(await load()), [apply, load]);

  useEffect(() => {
    let alive = true;
    load().then((data) => {
      if (alive) apply(data);
    });
    return () => {
      alive = false;
    };
  }, [load, apply]);

  const addNames = useCallback<RaffleStore['addNames']>(
    async (input) => {
      const candidates = typeof input === 'string' ? parseNames(input) : input.slice();
      const result = partitionNewNames(
        entrants.map((e) => e.name),
        candidates,
      );
      const now = Date.now();
      await raffle.addEntrants(result.added.map((name, i) => ({ id: newId('e'), name, createdAt: now + i })));
      await reload();
      return result;
    },
    [entrants, raffle, reload],
  );

  const renameEntrant = useCallback<RaffleStore['renameEntrant']>(
    async (id, name) => {
      const others = entrants.filter((e) => e.id !== id).map((e) => e.name);
      if (partitionNewNames(others, [name]).duplicates.length > 0) return 'duplicate';
      await raffle.renameEntrant(id, name);
      await reload();
      return 'ok';
    },
    [entrants, raffle, reload],
  );

  const removeEntrant = useCallback<RaffleStore['removeEntrant']>(
    async (id) => {
      const removed = entrants.find((e) => e.id === id);
      await raffle.removeEntrant(id);
      await reload();
      return async () => {
        if (removed) await raffle.addEntrants([removed]);
        await reload();
      };
    },
    [entrants, raffle, reload],
  );

  const setPrize = useCallback(
    async (value: string) => {
      setPrizeState(value);
      await raffle.setPrize(value);
    },
    [raffle],
  );

  const setExcludePreviousWinners = useCallback(
    async (value: boolean) => {
      setExclude(value);
      await raffle.setExcludePreviousWinners(value);
    },
    [raffle],
  );

  const recordDraw = useCallback(
    async (draw: Omit<Draw, 'clearedAt'>) => {
      await raffle.recordDraw(draw);
      await reload();
    },
    [raffle, reload],
  );

  const startNewRound = useCallback(async () => {
    const cleared = await raffle.clearWinners(Date.now());
    await reload();
    return async () => {
      await raffle.restoreWinners(cleared);
      await reload();
    };
  }, [raffle, reload]);

  const value = useMemo<RaffleStore>(() => {
    const eligible = eligibleEntrants(entrants, draws, exclude);
    return {
      ready,
      entrants,
      draws,
      prize,
      excludePreviousWinners: exclude,
      eligible,
      activeWinnerCount: draws.filter((d) => d.clearedAt === null).length,
      addNames,
      renameEntrant,
      clearAll: async () => {
        await raffle.clearAll();
        await reload();
      },
      removeEntrant,
      setPrize,
      setExcludePreviousWinners,
      recordDraw,
      startNewRound,
    };
  }, [
    raffle,
    reload,
    ready,
    entrants,
    draws,
    prize,
    exclude,
    addNames,
    renameEntrant,
    removeEntrant,
    setPrize,
    setExcludePreviousWinners,
    recordDraw,
    startNewRound,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useRaffle(): RaffleStore {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useRaffle must be used inside RaffleProvider');
  return ctx;
}
