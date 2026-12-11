# Phase 1 Report

## Status

| Area | State |
|---|---|
| Project | Expo SDK 58, React Native 0.88, TypeScript strict, Expo Router (`src/app`), Git on `main` |
| Architecture | Pure engine (`src/engine`: seeded RNG, timer, scoring, session/action-envelope contract), SQLite with append-only migrations (`src/db`), repositories, typed i18n, audio/haptics services. Multiplayer seam = serializable actions with sequence numbers; no networking. |
| Identity | "Pista sa kanto": branded native + animated splash, parol app icon, kanto street and banderitas illustrations drawn in code, signboard buttons with solid edges, Lilita One display face |
| Screens | Splash, Home (featured raffle, category chips, all 10 modules), game detail, Raffle setup/spin/history, Party guest list, Settings (language, sound, vibration, reduce motion) |
| Raffle Roulette | **Playable.** Add/paste/edit/remove entrants with Undo, prize, optional "win only once", fair uniform draw, animated wheel that lands on the recorded winner, sound + haptics + confetti, persistent history, new round with Undo |
| Other 9 modules | Listed with honest Preview badge and no play button. Party Manager is a working guest list, labeled "Listahan pa lang" |
| Languages | Filipino (default), English, Bisaya (draft) |

## Verification

Done on this machine:

- `npx tsc --noEmit`: pass.
- `npx expo lint`: pass, no warnings.
- `npx jest`: **65/65 tests, 9 suites.**
  - Raffle logic: the wheel lands inside the winner's segment for 2 to 60 entrants × 40 seeds. The draw is uniform over 25,000 draws. Previous winners are excluded, and the draw refuses when nobody is eligible.
  - Persistence: real SQL on Node's SQLite. Covers migrations (fresh, partial, rollback, too-new, gaps), entrants and winners surviving a reopen, duplicate-winner prevention across a reopen, new round with undo, and corrupt settings.
  - i18n: all three languages share the same keys and placeholders.
  - Theme: WCAG AA contrast.
  - Catalog: 10 modules; only Raffle is playable.
  - **App flow** (real routes rendered in Jest, not on a device): home lists all 10 modules; a preview game has no play button; a full raffle run checks duplicate entry, prize, spin, that the reveal matches the recorded winner, eligible/winner counts and the history screen; language switches to English and Bisaya.
- `npx expo export --platform android`: production Hermes bundle compiles (4.3 MB).
- Offline: no `fetch`, XMLHttpRequest, WebSocket, URLs, analytics or updates packages anywhere in `src`. This is a static check, not a network trace.

**Not verified:**

- Physical device. Nothing has run on a phone yet.
- Visual screenshots. The web layout preview bundled, but headless Chrome would not start under this machine's memory pressure (7.9 GB RAM, about 0.5 GB free).
- On-device behavior:
  - frame rate of the wheel and confetti;
  - small-screen layout at 360 dp;
  - TalkBack and large font sizes;
  - sound and haptic feel;
  - Android back during a spin.
- Native-speaker review of the Bisaya copy.

## Launch (Expo Go)

1. Phone and PC on the same Wi-Fi. Install **Expo Go** from the Play Store; it must support SDK 58.
2. `npm install`, then `npx expo start`.
3. Scan the QR code with Expo Go.

If the phone cannot connect:
- Windows may be blocking Node.js on this "Public" Wi-Fi profile. Allow Node.js through the firewall, or set the network to Private.
- `npx expo start --tunnel` works around it, but it routes through a third-party tunnel.

Other commands: `npm test`, `npm run typecheck`, `npm run lint`, `npm run gen:assets` (rebuilds the icon, splash and sounds).

## Remaining blockers

- **Device test pending.** First Expo Go run on a low-end Android phone.
- **Node 24.2.0** is installed; some SDK 58 packages declare Node ≥ 24.3. It works today but prints engine warnings; upgrade Node.
- **This PC is resource-starved.** Metro and Jest are slow while other heavy apps run. There is no Android SDK or emulator, so device builds rely on Expo Go.
- **Bisaya copy** needs a native speaker.
- **Phase 2 inputs:** Stop Dance needs owner-approved, legally usable music. The icon font (1.3 MB) could be subset if app size matters.
