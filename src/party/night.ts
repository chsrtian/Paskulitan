import { kvGetJson, kvSetJson } from '@/db/kv';
import type { SqlDatabase } from '@/db/types';
import { placements, type Run } from '@/games/night/logic';
import { createRng, shuffle } from '@/engine/rng';
export function newParty(id: string) {
  return {
    id,
    title: 'Paskulitan',
    teams: ['Parol', 'Capiz'],
    colors: ['parol', 'dahon'] as ('parol' | 'dahon' | 'capiz' | 'sili')[],
    groups: {} as Record<string, number>,
    prizes: [] as string[],
    games: [] as string[],
    since: Date.now(),
  };
}
export type Party = ReturnType<typeof newParty>;
export function assign(ids: string[], count: number, seed: number) {
  return Object.fromEntries(shuffle(ids, createRng(seed)).map((id, i) => [id, i % count]));
}
export type Summary = Pick<
  Run,
  'party' | 'names' | 'ids' | 'kind' | 'scores' | 'team' | 'phase' | 'turn' | 'roundsPlayed'
>;
export function table(history: Summary[], team: boolean) {
  const rows = new Map<string, { name: string; points: number }>();
  for (const s of history) {
    if (s.phase !== 'final' || s.team !== team || s.kind === 'monito' || s.names.length < 2) continue;
    const awards = placements(s.scores);
    s.ids.forEach((id, i) =>
      rows.set(id, { name: rows.get(id)?.name ?? s.names[i], points: (rows.get(id)?.points ?? 0) + awards[i] }),
    );
  }
  return [...rows.values()].sort((a, b) => b.points - a.points);
}
export function nightRepository(db: SqlDatabase) {
  return {
    async list() {
      return kvGetJson<Party[]>(db, 'host.v1', []);
    },
    async save(parties: Party[]) {
      await kvSetJson(db, 'host.v1', parties);
    },
    async history(id: string) {
      // Each session is one upserted row. Replay of a final screen has no scoring side effects.
      const rows = await db.getAllAsync<{ state_json: string }>(
        `SELECT state_json FROM game_sessions s WHERE schema_version=2 AND json_valid(state_json) AND party_id=? AND game_id!='monito' AND (json_extract(state_json,'$.phase')='final' OR id=(SELECT id FROM game_sessions WHERE game_id=s.game_id AND party_id=s.party_id ORDER BY updated_at DESC,rowid DESC LIMIT 1)) ORDER BY updated_at DESC`,
        [id],
      );
      return rows
        .map((r) => JSON.parse(r.state_json) as Summary)
        .filter(
          (s) =>
            Array.isArray(s?.ids) &&
            Array.isArray(s.names) &&
            Array.isArray(s.scores) &&
            s.scores.length === s.names.length,
        );
    },
  };
}
