# Changelog

All notable releases of Paskulitan. Dates are Philippine time (UTC+8). Detailed verification records are in [docs/history/](docs/history/).

## [0.4.1] - 2026-12-12

Version code 4 · ARM64 · test-signed · `Paskulitan-v0.4.1.apk` (54,103,480 bytes, SHA-256 `a0b8dee1…6ce2f5c4`)

### Added
- **Wi-Fi Live Display**: a read-only audience view served from the phone to any browser on the same private Wi-Fi, with QR or 6-digit PIN pairing. Henyo words, unopened bayong gifts and unrevealed answers stay hidden.
- **Android screen mirroring** shortcut to the phone's Cast settings, with a warning that mirroring shows host controls.
- **Christmas light patterns**: cycle, steady, parol (mirrored waves), chase and twinkle, saved as a preference and respecting Reduce motion.
- **13 new carol arrangements** alongside 7 originals (20 tracks), menu music, and coordinated music previews across the app.
- New folded **parol** artwork shared by the launcher icon, splash, app and browser view. Original emblems for all ten games.
- Developer credit **Christian Roble** and version in the footers. Third-party license texts under **Settings → Licenses**.
- Pamasko o Bayong: player count, **sample gifts**, choosing who starts, and separate messages for missing gifts and roster errors.

### Changed
- One compact music control (previous / play-pause / next) in Settings, the music library, Trip to Jerusalem and Stop Dance.
- Pinoy Henyo countdown: normal tick, urgency from 10 seconds and a faster final 5.
- 20 redesigned sound effects plus a focus bed for Trivia.
- Live Display sheet is inset-aware and scrollable.

### Fixed
- Prize confirmations and finishing Stop Dance now happen on the game screen. Android's own dialogs no longer pause the round before the host confirms.
- Opening and closing Live Display keeps the active round.

### Verified
- TypeScript, Expo lint and 131 Jest tests in 21 suites.
- Physical gameplay on a Vivo Y05, Wi-Fi Live Display tested with Edge on a laptop, in-place update from v0.3 with data retained, installed APK hash and v2 signature checked.

## [0.3.0] - 2026-12-12

Version code 2 · 53,796,328 bytes

### Added
- **Trip to Jerusalem** and **Pamasko o Bayong** replace the retired Monito Monita and Christmas Bingo modules. Earlier history from those games stays archived.
- Stop Dance and Trip share a manual music transport with host-chosen stops (no timed freeze).
- **Local music import** with content de-duplication. Only the app's own copies are ever deleted.
- 20 original instrumental tracks. All earlier sound effects regenerated.
- Bring Me grows to 210 missions, including 60 *Kulitan* challenges.
- Optional falling lights, snow and glowing parol on Home.
- Settings: sound preview, music and effect levels, mute, haptics, motion and seasonal options.

### Changed
- Pinoy Game Show needs the host to pick the contestant. Each award records contestant, board, answer and points. Undo can reopen the previous board.
- Raffle Roulette: one centered wheel geometry, bulk entry, clear-all confirmation, editing and a pending-write guard.
- Trivia shows both scores above the choices and the source domain.

## [0.2.0] - 2026-12-12

Version code 1 · 37,966,776 bytes · first Android test candidate

### Added
- All game modules playable: Pinoy Henyo (315 words), Pinoy Game Show (60 boards), Stop Dance, Bring Me, Pinoy Trivia (150 sourced questions), Charades (200 prompts), Monito Monita and Christmas Bingo, alongside Raffle Roulette.
- **Party Manager**: named parties, guests, two color teams, prizes, program, history and 3-2-1 party points with separate guest and team standings.
- Pause, save and resume for unfinished games. Results stored as unique SQLite sessions.
- Windows ARM64 release build procedure and Expo Speech / Screen Capture integrations.

## [0.1.0] - 2026-12-11

Phase 1 foundation (not distributed as an APK)

### Added
- Expo SDK 58 / React Native / TypeScript app with Expo Router and SQLite migrations.
- "Pista sa kanto" visual identity, branded splash and Lilita One typeface.
- **Raffle Roulette** playable: entrant editing with Undo, prize, "win only once", uniform draw, animated wheel, sound, haptics, confetti and persistent history.
- Filipino, English and Bisaya. 65 tests.

[0.4.1]: https://github.com/chsrtian/Paskulitan/commit/3d496de
[0.3.0]: https://github.com/chsrtian/Paskulitan/commit/7e2a103
[0.2.0]: https://github.com/chsrtian/Paskulitan/commit/7ae525f
[0.1.0]: https://github.com/chsrtian/Paskulitan/commit/7b14a0c
