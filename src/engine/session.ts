/**
 * The contract every game implements.
 *
 * Multiplayer readiness: all state changes go through serializable actions wrapped in
 * an `ActionEnvelope` with a sequence number and actor. Today a single phone applies
 * them locally. A future transport (e.g. local Wi-Fi) only has to deliver envelopes to
 * the host in order; no game logic changes. No networking exists yet.
 */
export type GameId =
  | 'henyo'
  | 'raffle'
  | 'monito'
  | 'gameshow'
  | 'stopdance'
  | 'bringme'
  | 'bingo'
  | 'trivia'
  | 'charades'
  | 'party';

export interface GameAction {
  type: string;
}

export interface GameState {
  phase: string;
}

export interface GameDefinition<Config, State extends GameState, Action extends GameAction> {
  id: GameId;
  /** Bump when the saved State shape changes; older saves are discarded. */
  stateSchemaVersion: number;
  createInitialState(config: Config, seed: number): State;
  /** Pure. Unknown or out-of-phase actions must return `state` unchanged. */
  reduce(state: State, action: Action): State;
}

export interface ActionEnvelope<Action extends GameAction> {
  sessionId: string;
  /** Must be exactly the session's `seq + 1`. */
  seq: number;
  /** Device or player that produced the action. 'local' until multiplayer exists. */
  actorId: string;
  at: number;
  action: Action;
}

export interface GameSession<State extends GameState> {
  id: string;
  gameId: GameId;
  seq: number;
  schemaVersion: number;
  state: State;
  createdAt: number;
  updatedAt: number;
}

export function createSession<Config, State extends GameState, Action extends GameAction>(
  def: GameDefinition<Config, State, Action>,
  opts: { id: string; config: Config; seed: number; now: number },
): GameSession<State> {
  return {
    id: opts.id,
    gameId: def.id,
    seq: 0,
    schemaVersion: def.stateSchemaVersion,
    state: def.createInitialState(opts.config, opts.seed),
    createdAt: opts.now,
    updatedAt: opts.now,
  };
}

/** Applies one envelope. Out-of-order or foreign envelopes are ignored. */
export function applyEnvelope<Config, State extends GameState, Action extends GameAction>(
  def: GameDefinition<Config, State, Action>,
  session: GameSession<State>,
  envelope: ActionEnvelope<Action>,
): GameSession<State> {
  if (envelope.sessionId !== session.id || envelope.seq !== session.seq + 1) return session;
  const next = def.reduce(session.state, envelope.action);
  return { ...session, seq: envelope.seq, state: next, updatedAt: envelope.at };
}
