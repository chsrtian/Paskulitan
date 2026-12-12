# Paskulitan 0.2 • Android test candidate

## What changed
The clean baseline was 7b14a0c with 65 passing tests. The project stays on Expo 58, React Native, Router, SQLite and TypeScript. See [research and creative direction](../../docs/GAME_DESIGN_RESEARCH.md), [asset provenance](../../assets/ATTRIBUTION.md), and [handoff](PHASE_2_PROGRESS.md). Codex 0.177.3 and Claude share 20 project skills. Third-party pins remain in skills-lock.json. The generated mirror uses skills-mirror.lock.json.

Choose a game for quick play or open Party Manager to name a party, enter guests, prepare two teams and choose games. A new party is under History. Returning to a game offers the latest unfinished save for this party. Pausing freezes the remaining time. After an ungraceful process kill the last action checkpoint is used, so time since that action may be restored. Completing a match saves its raw scores. First through third receive 3, 2 and 1 party points, with shared ranks, skipped places and zero for no score. Only matched guest or team IDs compete. Quick play, forced early finishes, gifts and raffles earn no points. The two leaderboards are separate. Results are projections of unique SQLite sessions.

## Acceptance evidence

Use the weights from the brief when testing in person. No numerical quality grade is inferred from code. Each row connects rules (20%), identity (20%), motion (15%), sound (15%), content (10%), shared-phone use (10%) and reliability (10%). Visual and audio descriptions are implemented intent pending device review.

|Module|Play and content|Presentation and feedback|Shared-phone and reliability check|
|---|---|---|---|
|Pinoy Henyo|315 entries, yes/no/maybe, single or rapid, timed penalty|Amber arena, pop or fade, short chime|Concealed start, landscape controls, balanced turns and timeout tests|
|Raffle Roulette|Host prizes, import, history and exclusion|Original wheel, peg ticks and fanfare|Original statistical and landing regression tests, persisted winner flow|
|Monito Monita|30 themes, custom theme and peso budget|Sealed letter and opening chime|Screen capture protection, explicit read action, background concealment and one-to-one draw tests|
|Pinoy Game Show|60 four-answer boards with prepared weights, alternating control, one steal|Stage lights, opening tiles, low strikes and bank transfer cue|Host toggle, three strikes, failed steal and sweep tests|
|Stop Dance|25 optional cues, two local tracks and host eliminations|Beat pulse, hard cut and freeze cue|No movement detection. Multiple freezes, interval bounds and last-player tests|
|Bring Me|150 missions, replace unavailable items, host awards one|Green mission reveal, urgent ticks|Safety reminder, skip, timeout and tie tests|
|Christmas Bingo|75 balls, per-player cards, four patterns|Ball entrance, chime, optional device voice|Auto/manual draw, full grid, free center and near-miss tests|
|Pinoy Trivia|150 questions with source links, equal turns, optional timer|Question progress, answer lock, optional Focus music|Shuffled answer positions, no early marks, explanations and multi-question tests|
|Charades|200 prompts, rapid acting relay|Curtains, pass fade and round cue|Actor handover, score and unresolved prompt tests|
|Party Manager|Named programs, guests, color teams, prizes and history|Shared signboards, tab selection, confirmation sounds|Party-switch regression, SQLite upserts, tie ranking and balanced team tests|

Counts are records across three locales, never multiplied by translations. Common proper names and loanwords may intentionally share a spelling. Filipino and Cebuano copy needs native review. Trivia uses 41 geography, 22 history, 21 culture, 18 language, 17 food, 16 Christmas and 15 general questions. Provincial capitals use the dated DBM directory. Sources are strings for reference and never fetched. Structural tests cannot validate naturalness or adjudicate disputed facts.

## Rebuild on this Windows machine

Use Node 24, JDK 17, Android platform 37.0, build tools 37.0.0, NDK 27.1.12297006 and CMake 3.22.1. Node 24.2 warns on some dependency engine ranges. Use the existing lockfile. Expo Speech and Screen Capture are MIT, Expo Go compatible native integrations for optional speech and Android recent-app privacy. Keep Awake was already present transitively. No custom server, inference or paid service is needed.

```powershell
$env:JAVA_HOME='C:\Android\jdk-17'
$env:ANDROID_HOME='C:\Android\Sdk'
$env:Path="$env:JAVA_HOME\bin;$env:Path"
$env:NODE_ENV='production'
$env:EXPO_NO_TELEMETRY='1'
npx.cmd expo prebuild --platform android --no-install
node scripts/prepare-android.mjs
Set-Location android
.\gradlew.bat --no-daemon --no-parallel --max-workers=2 "-Dorg.gradle.jvmargs=-Xmx1152m -XX:MaxMetaspaceSize=512m -Dfile.encoding=UTF-8" "-Pkotlin.compiler.execution.strategy=in-process" "-PreactNativeArchitectures=arm64-v8a" :app:assembleRelease
```

The release variant uses Expo's generated debug key for sideload testing only. No production key or store upload. The generated android directory is ignored. Inspect any package.json script change from prebuild. The Windows preparation step bounds C++ and Metro jobs and shortens object filenames.

## Verification boundaries
No connected phone was found. Render tests simulate 360 × 720 dp, font scale 1.5, top and bottom insets and landscape. They assert controls and disclosure states. They cannot measure actual clipping, keyboard behavior, TalkBack focus, audio latency, audio focus during calls, app-switcher snapshots, memory or FPS. Test on the Vivo in airplane mode from a fresh install, with high font scaling, mute and reduce motion. Check long names, all languages, call interruption, landscape, app kill and reopen, and a complete multi-game party. Let Filipino and Cebuano speakers and a mixed-age group judge timing, phrasing and entertainment.

Bingo tries identifiers advertising local voices and otherwise remains visual. No voice is bundled. Android voice metadata varies. Stop Dance uses bundled tracks only. Pair exclusions and sensor controls are omitted. Gift secrecy is for casual handoff, with no PIN or encrypted database. A participant with control of the phone can deliberately open someone else's envelope. Two team slots are supported. These limitations and hardware checks remain open for acceptance.
