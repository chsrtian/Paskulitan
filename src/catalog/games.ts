import type { ComponentProps } from 'react';
import type MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { Href } from 'expo-router';

import type { GameId } from '@/engine/session';
import type { Dictionary } from '@/i18n';
import { palette } from '@/theme/colors';

export type Category = keyof Omit<Dictionary['categories'], 'all'>;
export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/**
 * - playable: complete, can be played end to end.
 * - foundation: usable tool with some features still to come (labelled in its screen).
 * - preview: not playable yet. Shown honestly with a Preview badge and no play button.
 */
export type GameStatus = 'playable' | 'foundation' | 'preview';

export interface CatalogEntry {
  id: GameId;
  category: Category;
  status: GameStatus;
  icon: IconName;
  /** Signboard color behind the icon. */
  tone: keyof typeof signTones;
  minPlayers: number;
  maxPlayers: number | null;
  /** Where "play" goes, for playable and foundation entries. */
  route?: Href;
}

/** Face + ink pairs that pass contrast (see paskulitan-design). */
export const signTones = {
  parol: { face: palette.parol, ink: palette.tinta, edge: palette.parolEdge },
  sili: { face: palette.sili, ink: palette.capiz, edge: palette.siliEdge },
  dahon: { face: palette.dahon, ink: palette.capiz, edge: palette.dahonEdge },
  capiz: { face: palette.capiz, ink: palette.tinta, edge: palette.capizEdge },
} as const;

export const catalog: readonly CatalogEntry[] = [
  { id: 'henyo', category: 'guessing', status: 'playable', icon: 'head-lightbulb-outline', tone: 'parol', minPlayers: 2, maxPlayers: null },
  { id: 'raffle', category: 'luck', status: 'playable', icon: 'ferris-wheel', tone: 'sili', minPlayers: 2, maxPlayers: null, route: '/raffle' },
  { id: 'trip', category: 'active', status: 'playable', icon: 'chair-school', tone: 'dahon', minPlayers: 2, maxPlayers: null },
  { id: 'gameshow', category: 'quiz', status: 'playable', icon: 'podium', tone: 'capiz', minPlayers: 2, maxPlayers: null },
  { id: 'stopdance', category: 'active', status: 'playable', icon: 'music-note', tone: 'sili', minPlayers: 1, maxPlayers: null },
  { id: 'bringme', category: 'active', status: 'playable', icon: 'basket-outline', tone: 'parol', minPlayers: 4, maxPlayers: null },
  { id: 'bayong', category: 'luck', status: 'playable', icon: 'gift-outline', tone: 'dahon', minPlayers: 1, maxPlayers: null },
  { id: 'trivia', category: 'quiz', status: 'playable', icon: 'lightbulb-on-outline', tone: 'capiz', minPlayers: 1, maxPlayers: null },
  { id: 'charades', category: 'guessing', status: 'playable', icon: 'drama-masks', tone: 'sili', minPlayers: 4, maxPlayers: null },
  { id: 'party', category: 'host', status: 'playable', icon: 'account-group-outline', tone: 'capiz', minPlayers: 1, maxPlayers: null, route: '/party' },
];

export const categories: readonly Category[] = ['guessing', 'luck', 'active', 'quiz', 'host'];

export function findGame(id: string): CatalogEntry | undefined {
  return catalog.find((g) => g.id === id);
}

export function gamesIn(category: Category | 'all'): CatalogEntry[] {
  const list = category === 'all' ? catalog.slice() : catalog.filter((g) => g.category === category);
  // Playable first so the party can start fast; otherwise keep catalog order.
  const weight = (s: GameStatus) => (s === 'playable' ? 0 : s === 'foundation' ? 1 : 2);
  return list.sort((a, b) => weight(a.status) - weight(b.status) || Number(b.id==='raffle')-Number(a.id==='raffle'));
}
