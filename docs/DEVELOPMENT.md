# Paskulitan Development Guide

[← Back to README](../README.md)

Environment setup, architecture, testing and the Android release build for Paskulitan v0.4.1.

> The source is public for reading and learning. It isn't open-source licensed. See [COPYRIGHT.md](../COPYRIGHT.md).

---

## Stack

| Area | Technology |
|---|---|
| Framework | **Expo SDK 58** (`expo ~58.1.2`), **React Native 0.88.2**, React 19.3, React Compiler enabled |
| Language | **TypeScript 6** in strict mode |
| Navigation | Expo Router (typed routes) |
| Storage | **expo-sqlite** with append-only migrations (`src/db/migrations.ts`) |
| Animation | Reanimated 4 + react-native-worklets, react-native-svg (all illustrations are drawn in code) |
| Audio | expo-audio (music, effects, local imports via expo-document-picker + expo-file-system) |
| Device | expo-haptics, expo-keep-awake, expo-screen-capture (hides secret screens from screenshots and recents) |
| Live Display | Custom Kotlin native module [`native/Display.kt`](../native/Display.kt) + `toqr` for QR codes |
| Font | Lilita One (SIL OFL 1.1) via `@expo-google-fonts/lilita-one` |
| Tests | Jest 30 with `jest-expo`, `@testing-library/react-native`. Persistence tests run real SQL on Node's built-in SQLite |
| Lint | ESLint 9 with `eslint-config-expo` |
| Package manager | **npm**, with the committed `package-lock.json` |

Platform: **Android only** (min SDK 24 / Android 7.0, target SDK 36, compile SDK 37, ARM64 release builds). The web target exists only as a layout preview during development.

---

## Requirements

| Tool | Version | Notes |
|---|---|---|
| Node.js | **24.3+** (or 22.13+) | Matches the engine range declared by Expo SDK 58. Node 24.2 works but prints engine warnings. |
| npm | Bundled with Node | Use `npm ci` for reproducible installs |
| Git | Any recent version | |
| *For Android builds only:* | | |
| JDK | **17** | |
| Android SDK | Platform **37**, build-tools **37.0.0** | |
| Android NDK | **27.1.12297006** | |
| CMake | **3.22.1** (SDK package) | |
| *Optional, to regenerate audio:* | Python 3 + NumPy, FFmpeg | Only for `scripts/cues.py`, `playlist.py`, `carols.py` |

---

## Get the code

```bash
git clone https://github.com/chsrtian/Paskulitan.git
cd Paskulitan
npm ci
```

`npm ci` installs exactly what `package-lock.json` records. Add or upgrade native packages with `npx expo install <pkg>` so versions stay compatible with SDK 58.

---

## Run in development

```bash
npx expo start            # Metro dev server, then scan the QR code
npx expo start --android  # open on a connected device or emulator
npx expo start --web      # browser layout preview only
```

- **Expo Go** (supporting SDK 58) can run almost everything: games, music, SQLite, settings.
- **Live Display doesn't work in Expo Go.** It needs the `PaskulitanDisplay` native module, which exists only in a native Android build (see below). In Expo Go the Live Display sheet shows *Check local network access* because the module is missing.
- If the phone can't reach Metro on Windows, allow Node.js through the firewall or set the Wi-Fi profile to *Private*.

---

## Verify

```bash
npm run typecheck          # tsc --noEmit
npm run lint               # expo lint
npm test -- --runInBand    # Jest (in band recommended on low-memory machines)
node scripts/verify-assets.mjs   # every referenced sound exists and has provenance
```

The v0.4.1 release passed TypeScript, Expo lint and **131 tests in 21 suites**. The tests cover:

- **Pure logic**: seeded RNG, timers, scoring and ranking, raffle uniformity and wheel-landing geometry, every game's rules and scenarios, deck validation (unique prompts, sources, four-answer trivia, three languages).
- **Persistence**: real SQL migrations (fresh, partial, rollback, too-new), sessions surviving a reopen, party scoping.
- **i18n**: Filipino, English and Bisaya share the same keys and placeholders.
- **Flows**: real routes rendered in Jest (home, raffle, settings, in-stage confirmations).
- **Live Display projection**: public views never include hidden words or unopened gifts.

`npx expo-doctor` reports package version drift against SDK 58's recommendations. That drift is known and was deliberately not upgraded for v0.4.1.

---

## Architecture

```text
src/
├── app/                 Expo Router routes. Screen wiring only, no logic
│   ├── index.tsx        Home
│   ├── games/[id].tsx   Game detail, setup and stage for the night games
│   ├── raffle/          Raffle setup, spin, history
│   ├── party.tsx        Party Manager
│   └── settings.tsx
├── screens/             Screen bodies (home, night games, raffle, party, settings)
├── components/          Shared UI: buttons, chips, music transport, toasts, dialogs
├── illustrations/       Parol, lights, game emblems and stage art as SVG / views
├── engine/              Pure TS: seeded RNG, timer, scoring, session/action contract
├── games/
│   ├── raffle/          Raffle logic, wheel geometry, repository
│   └── night/           Logic for the other games + decks (words, quiz, extra, kulitan)
├── catalog/             The ten modules, categories and routes
├── db/                  SQLite open, migrations, key-value store, session store
├── party/  settings/    Repositories for parties, guests, teams, prizes and preferences
├── live/                Public projection, browser receiver page, Live Display sheet
├── services/            Audio, playlist, local music library, countdown, haptics
├── i18n/                fil (shape), en, ceb + per-game strings
├── theme/               Palette, spacing, type tokens
└── testing/             Jest helpers and mocks
native/Display.kt        Live Display HTTP server (copied into the generated Android project)
assets/                  Icon/splash, 20 music tracks, 21 sound effects, license notices
scripts/                 Asset generation, Windows build prep, APK and audio checks
docs/                    User, install, Live Display and developer docs, history, screenshots
```

**Key design rules**

- **Game logic is pure TypeScript** (`src/engine`, `src/games/**/logic.ts`): deterministic, seeded and tested first. Screens call it and render the result.
- **Every state change is a serializable action**, and sessions are saved to SQLite after each action. Unfinished games can resume after the app is closed or killed.
- **Migrations are append-only.** Never edit or reorder a published migration.
- **Strings come from `src/i18n/`.** `fil.ts` defines the shape that `en` and `ceb` must match.
- **Offline by design.** The app makes no internet requests and has no analytics, ads, accounts or OTA updates. The only networking is the opt-in local Live Display server.
- **Colors, spacing and type come from theme tokens** (the "Pista sa kanto" palette: midnight navy, parol amber, capiz cream).

**Live Display internals.** `Display.kt` binds a `ServerSocket` to the phone's site-local Wi-Fi address on a random port. It serves one self-contained HTML receiver (`src/live/receiver.ts`) with a strict CSP. A receiver pairs with a 6-digit PIN (rate-limited) or the 48-hex-character key carried in the QR fragment, then polls `/state` with a bearer key and a revision number. It accepts site-local or loopback peers only, checks `Host` and `Origin`, allows at most 6 receivers, and stops on `onHostPause`. Screens publish only `PublicView` objects built in `src/live/project.ts` from public fields.

---

## Build the Android APK

`android/` is **generated** by `expo prebuild` and isn't committed. These are the commands used for the v0.3 and v0.4.1 releases on a Windows 11 PC with 8 GB of RAM. Adjust the paths to your SDK and JDK.

```powershell
# 1. Environment (PowerShell)
$env:JAVA_HOME = 'C:\Android\jdk-17'
$env:ANDROID_HOME = 'C:\Android\Sdk'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
$env:NODE_ENV = 'production'
$env:EXPO_NO_TELEMETRY = '1'

# 2. Generate the native project and apply Paskulitan's Android preparation
npx.cmd expo prebuild --platform android --no-install
node scripts/prepare-android.mjs

# 3. Release build, ARM64 only, memory-bounded
Set-Location android
.\gradlew.bat --no-daemon --no-parallel --max-workers=2 `
  "-Dorg.gradle.jvmargs=-Xmx1152m -XX:MaxMetaspaceSize=512m -Dfile.encoding=UTF-8" `
  "-Pkotlin.compiler.execution.strategy=in-process" `
  "-PreactNativeArchitectures=arm64-v8a" `
  :app:assembleRelease
```

**Output:** `android/app/build/outputs/apk/release/app-release.apk`. Copy it to `releases/Paskulitan-v<version>.apk` for distribution. APKs are ignored by Git.

**What `scripts/prepare-android.mjs` does** (it refuses to run if the generated layout is unexpected):

- syncs `versionCode` / `versionName` from `app.json`
- adds `scripts/windows-build.cmake` to bound C++ jobs and shorten object paths (Windows path-length limits), and limits Metro to one worker
- adds an optional `-PpaskulitanQA` property that builds `com.paskulitan.app.qa`, a separate package for testing without touching the installed app's data
- copies `native/Display.kt` into the app and registers `DisplayPackage` in `MainApplication.kt`

**Timing and precautions.** A clean release build took about 23–57 minutes on the development PC (i5, 8 GB). Close other heavy programs, build once at a time, and keep `--max-workers=2`. Check `package.json` for unwanted changes after `prebuild`.

**Checks before distribution**

```powershell
& "$env:ANDROID_HOME\build-tools\37.0.0\aapt2.exe" dump badging releases\Paskulitan-v0.4.1.apk
& "$env:ANDROID_HOME\build-tools\37.0.0\apksigner.bat" verify --print-certs releases\Paskulitan-v0.4.1.apk
certutil -hashfile releases\Paskulitan-v0.4.1.apk SHA256
```

`scripts/check-apk.py` additionally checks ZIP integrity, the Hermes bundle header, ARM64-only native libraries and the hashes of the bundled audio. Edit the paths at the top of the script for the APK you're checking.

### Signing

- Releases **0.2 through 0.4.1 are signed with Expo's generated debug keystore** (Android Debug certificate). They're suitable for sideload testing only. `prepare-android.mjs` checks that this debug signing configuration is present.
- Android accepts an **update** only when the package name (`com.paskulitan.app`) and signing certificate match the installed app. Moving to a production key means users of test builds must reinstall.
- For a production key: create the keystore **outside the repository**, keep passwords in environment variables or a git-ignored `keystore.properties`, and never commit `*.jks`, `*.keystore` or credentials (`.gitignore` already excludes them). Back up the keystore: losing it means you can never publish updates for that package again.

---

## Assets and content

- `npm run gen:assets` regenerates the icon, adaptive icon, splash and favicon from code (`scripts/generate-assets.mjs`).
- Sound effects: `python scripts/cues.py`. Music: `scripts/playlist.py` and `scripts/carols.py` (NumPy + FFmpeg). All audio is original synthesis. See [ATTRIBUTION](../assets/ATTRIBUTION.md) and [MUSIC](../assets/MUSIC.md).
- Decks live in `src/games/night/{words,quiz,extra,kulitan}.ts` as compact `game category level|item|item` lines. Append only: never reorder a published group, because card IDs depend on position.
- Every new shipped asset must be self-made, public domain or openly licensed, and recorded in `assets/ATTRIBUTION.md`.

---

## AI agent configuration

The repository includes the project instructions and skills used during development with AI coding agents: `CLAUDE.md`, `AGENTS.md`, `.claude/skills/` (canonical) and `.agents/skills/` (generated mirror; regenerate with `node scripts/sync-skills.mjs`). Third-party skills are pinned in `skills-lock.json`, and their licenses are in `.claude/licenses/`. None of these are needed to build or run the app.

---

## Known limitations (v0.4.1)

- Test-signed APK, ARM64 only, no store release.
- Bisaya and Filipino copy still need native-speaker review.
- No TalkBack audit or physical TV-casting test yet. Live Display was physically tested with Edge on a laptop over Wi-Fi.
- Two team slots in Party Manager.
