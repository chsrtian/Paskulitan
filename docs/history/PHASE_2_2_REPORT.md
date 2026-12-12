# Paskulitan v0.4.1 • Phase 2.2

Android ARM64 test candidate, code 4. UI checkpoint 574d196. See [research and decisions](../../docs/PHASE_2_2_REFERENCES.md) and [music credits](../../assets/MUSIC.md).

## Installed update

Gradle BUILD SUCCESSFUL in 24m07s (532 tasks). Log .expo/release-v041.log. Local artifact releases/Paskulitan-v0.4.1.apk, 54,103,480 bytes (307,152 bytes above v0.3). ZIP, Hermes, ARM64, picker, 20 music files and 21 WAV hashes checked. Android v2 signing verified against the same debug certificate as v0.3. Test signing only.

SHA-256 A0B8DEE1406B5B73F7DA6789CC5F749E90C69B98EEC99C08FBF5E52A6CE2F5C4

Installed com.paskulitan.app in place via adb install -r at 16:22:45 Manila on 12 December 2026, after the requested 16:00 deadline. The installed APK hash matched. Original install time 10:47:03, English preference and saved Henyo Resume option retained. Left the round untouched. Disabled the separate QA package to prevent duplicate launcher entries. QA data remains available via adb shell pm enable --user 0 com.paskulitan.app.qa.

## Changes and device findings

- Bayong now distinguishes missing gifts from roster errors, shows the player count, offers sample gifts and lets the host choose who starts. On the Vivo, Christian, Parol, Capiz yielded three contestants. With no gifts the field requested three. Sample gifts enabled three rounds with Capiz first.
- The Vivo reproduced a separate problem. The app's own Android dialogs triggered a pause before the host could confirm a prize or finish Stop Dance. The affected actions now use in-stage confirmation. The Live Display panel distinguishes its own focus change from leaving the app.
- Henyo uses a normal tick, urgency from ten, and a faster final five. The 20 redesigned effects plus one focus bed passed PCM, reference and attribution checks. The music library has 13 new carol arrangements and seven originals. All 20 AAC files decoded in the earlier check (16,687,466 bytes). Menu music, previews and rounds share playback coordination. New module emblems and the Christian Roble credit were visible on-device.
- Live Display serves audience-only views on the host's private network. PIN or QR pairing, conditional polling and no browser game controls. Use a trusted network. HTTP is unencrypted. Android screen mirroring is separate and may show private controls.

## Owner polish

- One compact music control group for Settings, the library, Trip to Jerusalem and Stop Dance. A larger center button remains within reach during play.
- Live Display uses an inset-aware, scrollable sheet with aligned Wi-Fi and mirroring options. Both footers show Christian Roble and the version. License text is available separately in Settings.
- One folded parol design for Android launcher, splash, app and browser. Five persisted light options include a steady setting, mirrored waves, chase, twinkle and a cycle. Motion is driven on the UI thread and respects reduced motion.
- Typecheck, Expo lint, 27 focused tests, 131 full tests across 21 suites and 21 audio checks passed. The earlier 0.4.0 release was set aside when this patch was requested.

## Vivo Y05 • v0.4.1 QA

- Verified ARM64 com.paskulitan.app.qa, code 4 and matching v2 certificate. Installed with -r at 15:58 Manila. Installed SHA-256 matched 5DD8F657D3712C236B802CDA4FE9895837101391DB40629C299C52B0D0A55AEF. QA build took 56m56s after Expo regenerated the Android project.
- [Home](../../docs/qa-041/home041.png), [Settings preview](../../docs/qa-041/preview041.png), [footer](../../docs/qa-041/footer041.png) and [Live sheet](../../docs/qa-041/sheet041.png) checked on the Vivo. Tested cycling, mirrored, chase and twinkle controls. Android gfxinfo sampled 403 home frames, 0 flagged janky and a 24 ms 95th percentile. This is a short sample only.
- Verified the transport in both game setups and during play. [Trip](../../docs/qa-041/trip_freeze041.png) changed tracks, froze, went from 8 people and 7 chairs to 7 and 6, then restored the counts with Undo. Opening and dismissing Live Display left the round intact. [Stop Dance](../../docs/qa-041/stopplaying041.png) resumed its saved state, switched to Jingle Bells sa Plaza, played, paused and reached results through the new in-stage confirmation.
- Edge paired over Wi-Fi again. It followed both music games. Resumed the original QA Bayong selection after the update. The browser initially showed only Capiz and the five numbered options. Confirming the choice showed [Bayong 2 · Bibingka](../../docs/qa-041/reveal0411280.png). Sharing stopped when the phone app went to the background.

## Evidence before the UI patch

The initial QA build finished in 16m53s. Both isolated builds used com.paskulitan.app.qa, verified before install. The incremental fix build took 8m22s. QA used a separate data directory from the installed v0.3. Local records in .expo/evidence are excluded from Git. PINs, QR credentials and private device records are excluded from the report.

- The V2556 ran a 15-second Henyo round. Android recorded starts at 14:13:38.032 through 14:13:47.032 for the last ten seconds, including the change of player at 14:13:43.021. The end cue started at 14:13:47.998 against a 14:13:47.949 deadline. These are Android playback events, not acoustic latency measurements. See henyo-urgent.txt and public.jsonl.
- The menu showed Silent Night. Android reported active 32 kHz playback, pause on mute and playback again on unmute. Separate previews played for Jingle Bells sa Plaza and Deck the Halls. Stop Dance paused and resumed the same Deck the Halls player. Seven Settings sample taps produced seven 24 kHz starts. See sounds.audio, preview1.audio, preview2.audio, freeze.audio and resumed.audio.
- Edge on the laptop paired over real Wi-Fi without forwarding. The receiver followed the countdown, concealed the Henyo word and unrevealed gifts, showed Capiz selecting Bayong 2, and switched between dance and freeze. Re-pairing and disconnect worked. Unpaired state reads, POST and unknown paths were rejected. Henyo and Bayong snapshots fit 1280×720, 1920×1080, 1024×768 and 390×844. See edge.log. Protected phone screens were checked with UI Automator, not screenshots.
- Three failing tests reproduced the missing in-stage confirmation controls. After the fix, 21 targeted tests passed. The in-band full run passed 128 tests in 21 suites. TypeScript and Expo lint passed after unused and duplicate import cleanup. See .expo/full04.log, type04final.log and lint04final.log. The prior Expo Doctor run flagged SDK package version drift. No framework upgrade was made.

## Limits

Physical gameplay used the isolated package. The main update was checked for startup, preference retention and Henyo recovery availability. No subjective phone-speaker listening, exhaustive saved-data audit, physical casting to a TV, TalkBack pass or independent Cebuano review. No store release. The 4 PM deadline was missed following native regeneration and two ARM64 packaging runs.
