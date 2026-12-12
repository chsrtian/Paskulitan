---
name: paskulitan-game-engine
description: Architecture for Paskulitan party games - pure TypeScript game logic, state machines, turns, teams, scoring, timers, randomness, offline content decks, and session persistence. Use when adding or changing any game, rule, score, timer, shuffle, draw, content file, or saved state. Not for screen visuals or animation.
---

# Paskulitan Game Engine

The catalog is fixed by the owner: the ten modules in `src/catalog/games.ts`. Do not add, remove or replace modules without approval. Raffle Roulette (`src/games/raffle/`) is the reference implementation.

## Separation

```
src/engine/            rng, seed (UI edge only), timer, scoring, session contract
src/db/                SqlDatabase interface, migrations, kv, session store
src/games/<id>/
  logic.ts             pure reducer + selectors (no React, no Expo, no I/O)
  logic.test.ts
  repository.ts        SQL for this game, on the SqlDatabase interface
  content.ts           typed bundled data (when the game has content)
  components/          game-specific UI
src/screens/<id>/      screen bodies;  src/app/  routes only
```

`engine/` and `logic.ts` import nothing from `react`, `react-native`, or `expo-*`. If a rule can only be tested by rendering a screen, it is in the wrong file.

## Model

- State is a discriminated union on `phase` (e.g. `setup | handoff | playing | paused | roundEnd | finished`). Illegal states should not type-check.
- Transitions are one pure function: `reduce(state, action) => state`. Unknown or out-of-phase actions return the state unchanged.
- State is plain JSON: no classes, functions, `Date`, `Map`, or `Set`.
- Actions are serializable and applied through `applyEnvelope` (sequence number + actor). That is the multiplayer seam; do not add networking until asked.
- Each game exports one definition object (`id`, min/max players, `createInitialState(config, seed)`, `reduce`) so a registry can list games without special cases.
- Abstract only what two real games share. Build the first game concretely.

## Determinism

- No `Math.random()` or `Date.now()` inside logic. Pass a seed in; pass `now` in on the action.
- Seeded PRNG is a few lines in `engine/rng.ts`; no dependency.
- Shuffle with Fisher-Yates. Draws and raffles must be unbiased and tested. Gift-exchange pairing must never assign someone to themselves.

## Timers

- Store `endsAt` (or `remainingMs` while paused) and derive the display from the clock. Never count interval ticks; they drift and stop in the background.
- Backgrounding dispatches `pause`.

## Persistence

- Save after transitions, not on every timer frame.
- SQLite via `expo-sqlite`. Schema changes are a new entry in `src/db/migrations.ts` (append-only, contiguous versions, each in a transaction). Repositories take the `SqlDatabase` interface so `persistence.test.ts` can run them on Node's built-in SQLite. In-progress games use `createSessionStore`.
- Every saved blob carries `schemaVersion`. Validate on load; on mismatch or parse failure, discard it and start fresh.

## Content

- Bundled typed TS or JSON, each item with a stable `id`, locale text, and optional `difficulty` / `tags`.
- Track used ids within a session to avoid repeats; reshuffle when exhausted.
- Content must be family-safe and original or openly licensed. No lyrics or quotes from copyrighted works.

## Testing

Every reducer action, win condition, tie, minimum and maximum player count, deck exhaustion, and pause/resume has a test. Write the test first (`test-driven-development`).

## Physical party testing

Build an audience projection from a field allowlist. Never send host state or hide secrets only with styling. Default to concealed prompts. Treat the phone as authoritative.
