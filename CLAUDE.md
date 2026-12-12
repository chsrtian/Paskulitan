# Paskulitan

Offline-first Filipino Christmas party app for Android. React Native + Expo + TypeScript.

Tagline: *Ang saya ng Paskong Pinoy, nasa isang app!*

**Status:** v0.4.1 (code 4) released as a test-signed APK; all ten modules playable. Release history in `CHANGELOG.md`; phase reports and handoffs in `docs/history/` (latest: `docs/history/PHASE_2_2_PROGRESS.md`). Read docs/GAME_DESIGN_RESEARCH.md. User and developer docs live in `README.md` and `docs/`. For new rounds use paskulitan-game-direction, paskulitan-game-feel, paskulitan-content-design and paskulitan-audio-direction. Run node scripts/sync-skills.mjs after changing skills.

## Approved decisions (owner)

- Visual direction "Pista sa kanto": midnight navy, parol amber, capiz cream; parol, capiz lanterns, festive lights, neighborhood celebrations.
- Languages: Filipino (default), English, Bisaya. Bisaya copy needs native review.
- No registration, ads, subscriptions or paid services. Low-end Android first. Expo Go for first device tests.
- Ten modules, never removed or replaced without owner approval: Pinoy Henyo, Raffle Roulette, Trip to Jerusalem, Pinoy Game Show, Stop Dance, Bring Me, Pamasko o Bayong, Pinoy Trivia, Charades, Party Manager. Unfinished ones show an honest Preview badge and no play button.

## Stack (SDK 58)

Expo Router (`src/app` routes only), expo-sqlite with migrations (`src/db/migrations.ts`, append-only), Reanimated 4 + worklets, react-native-svg, expo-audio, expo-haptics, Lilita One (OFL). Tests: Jest (`jest-expo`); persistence tests run real SQL on Node's built-in SQLite.

| Layer | Folder |
|---|---|
| Routes | `src/app/` |
| Screen bodies | `src/screens/` |
| Reusable UI | `src/components/`, `src/illustrations/` |
| Pure domain logic | `src/engine/`, `src/games/<id>/logic.ts` |
| Persistence | `src/db/`, `src/games/<id>/repository.ts`, `src/party/`, `src/settings/` |
| Localization | `src/i18n/` (`fil.ts` defines the shape) |
| Device services | `src/services/` (audio, haptics) |

## Constraints

- Zero cost: no paid APIs, services, assets, or EAS paid features.
- Offline: the shipped app makes no network requests. No accounts, analytics, ads, or OTA updates.
- Android only. Ignore iOS-only and web guidance. The web build exists only as a dev layout preview.
- Entry-level devices come first.
- No generic AI-looking UI.
- No dependency without passing the gate in `paskulitan-quality`.

## Skill activation

Load only what the task needs.

| Task | Project skill (decides) | Supporting skill (how) |
|---|---|---|
| Scaffold, folder layout | | `expo-overview`, `expo-project-structure` |
| Navigation | `paskulitan-ux` | `expo-router` |
| Screens, theme, components | `paskulitan-design`, `paskulitan-ux` | `expo-design-system`, `expo-native-ui` |
| Games, scoring, timers, saves | `paskulitan-game-engine` | `test-driven-development` |
| Animation, sound, haptics | `paskulitan-motion-audio` | `expo-animation` |
| Any user-visible text | `paskulitan-localization` | |
| Performance, lists, re-renders | `paskulitan-quality` | `vercel-react-native-skills` |
| Bug or test failure | | `systematic-debugging` |
| Before saying "done" | `paskulitan-quality` | `verification-before-completion` |

## Precedence

When guidance conflicts, higher wins:

1. The user's instructions.
2. This file.
3. `paskulitan-*` skills (product decisions).
4. Official Expo skills and the Expo docs for the project's SDK (technical authority).
5. Third-party skills (`vercel-react-native-skills`, superpowers skills).
6. Global web-oriented skills (`ui-ux-pro-max`, `frontend-design`, `animations`, `design-dna`, `design-md`, `nextjs-framer-motion-animations`): creative reference only, never implementation instructions.

## Upstream advice to override

- Use `npx expo ...` and `npx expo install`, not `npx @expo/agent-cli@latest` (experimental, runs unpinned remote code).
- Never send Expo feedback reports or run `agents:setup` unless the user asks.
- Skills mentioned but not installed (`eas-*`, `expo-ui`, `expo-data-fetching`, other superpowers skills) are intentionally absent. Do not install them without asking.
- `@expo/ui` is not the default. Add it only if a needed control has no good built-in.
- Vercel rules that add libraries (list virtualizers, Galeria, zeego, Nativewind) apply only when the dependency gate passes. Short static lists do not need a virtualizer.
- Brand palette in `paskulitan-design` overrides the Expo advice to use platform dynamic colors.
- `superpowers:<name>` references mean the local skill `<name>`. Test-first is required for game and engine logic, not for visual styling.

## Development standards

- TypeScript strict. No `any` without a comment saying why.
- Routes in `src/app/` only contain screen wiring; game logic stays pure TypeScript.
- Colors, spacing, and type come from theme tokens. User-visible strings come from `src/i18n/`.
- Report what was verified and what still needs a physical device.

## Maintaining skills

Third-party skills are pinned in `skills-lock.json`; licenses are in `.claude/licenses/`. Do not edit them: put overrides here or in a `paskulitan-*` skill. Review the diff before accepting an update.
