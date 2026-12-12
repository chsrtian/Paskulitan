# Paskulitan v0.4 • recovery
Use git log -1 --oneline -- PHASE_2_2_PROGRESS.md for the latest checkpoint. Local screenshots, logs and test tools in ignored .expo. Never erase or uninstall the release.

## A · 7e2a103 baseline
Authorized Vivo V2556 Android 16 API 36 arm64, 720×1600 at 300 dpi. Installed com.paskulitan.app 0.3.0 code 2. Existing releases/Paskulitan-v0.3.apk SHA256 A0C6A27501491DBABFB61C3BB13478F1E671C428BD6DD8A3AE49043EF500DB92. Debug signing. 43 GB PC free. On device, Bayong UI Automator after entering Christian, Parol, Capiz and Play showed the names intact, empty gifts and “Check player count, names and selections.” parseNames handles separators. Required gifts = rounds + 2. Henyo has a saved session (henyo03.png). Do not overwrite it. Baseline playback timing unmeasured. Device media volume already 15/15. .expo/cues.log shows weak clock and low-mid urgent. Playlist source has one familiar melody. No build running. Next B then isolated QA application ID for on-phone validation before release.

B · after 318de40. Field errors, sample gifts, first player and count. Countdown, audio telemetry and 20 synthesized effects. Red tests then 19 passed across five suites. 21 WAV verified including focus bed. Physical playback pending isolated build. Next carols and coordinator.

C · after 28bb2a5. 13 carols and seven originals, 16,687,466 bytes, 20 unique decoded AAC verified, menu music and library. Previous playlist IDs mapped. Removed two hash-verified stale WAVs. 15 targeted tests and types passed. USB ready earlier, Wi-Fi unavailable at last check. No build running. Next icons and branding.

D · after 1373f47. Original 64-unit emblems, branding and application credits, existing MIT toqr pinned. 9 catalog and localization tests passed. Phone visual checks pending. Next Live Display then QA build.

E · after d619e88. Native port on private WLAN or explicit loopback QA mode, PIN and token, receiver, host status and public projections. 19 tests across Stage, app flows and secrecy passed. Updated canonical skills and synced. Next run isolated arm64 QA candidate with -PpaskulitanQA then F and G. No phone receiver verified yet.
ARM64 build for f1a3322 QA only launched at 2026-12-12T13:22:04 Manila, launcher PID 16836. Keep Gradle caches and native folders. Check java processes and inspect .expo/release-qa04.log and .expo/release-qa04.err before resuming. Do not restart while progressing. Inspect aapt for com.paskulitan.app.qa before installing. Copy to .expo/qa04.apk for testing only. Run F checks then G without QA property.

## F · physical pass on f1a3322
The original QA build succeeded in 16m53s. Preserved .expo/qa04.apk, SHA-256 F063DE53862BFAF25DD5D8F9529A86FE8EF454A0CFDF3A4B63706208232E056A. Verified QA ID, v2 debug signer matching v0.3, installed on V2556. LAN Edge pairing, state, reconnect, disconnect and rejection of unauthorized state, POST and unknown path passed. No USB forwarding. Local .expo/evidence contains Edge captures, public.jsonl, UI Automator text for protected screens, and Android audio event history. Android started the ten Henyo cues at 14:13:38.032 through 14:13:47.032, ending cue at 14:13:47.998 (deadline 14:13:47.949). Settings previews, menu mute/unmute, library and dance play/freeze/resume verified using Android player state. Speaker listening pending.

Christian, Parol, Capiz parsed as three. Missing gifts diagnosed. Sample prizes and Capiz first worked. Found Android blur from Alert and Modal paused Bayong, Stop Dance Finish and in-game Live Display. Three red confirmation tests. Replaced native confirmations inside the running stage, scoped the blur exception to the Live window and centered preview controls. 21 targeted tests passed. Types passed. Full Jest 128/128 across 21 suites and PCM checks 21/21. Removed duplicate and unused imports flagged by lint. Next verify the changed JS in an incremental QA build, recheck confirmations on saved QA sessions, then build without the QA property. Never replace the release Henyo save.

F2 · 092da51. TypeScript and Expo lint rechecked clean. Confirmed installed base APK byte-identical to the preserved v0.3. Incremental ARM64 QA build with the Android blur fixes started about 14:29 Manila. See .expo/qa04fixed.log. Check log and process before doing any build. Keep .expo/qa04.apk as initial repro. Verify updated .qa ID and signer and install with adb install -r, resume QA Bayong and test live modal and prize actions. Final release still pending.

QA fix build 8m22s, 25 executed. .expo/qa04fixed.apk F81664133FAA8F7EB39D0FCF9FE608C20E11AAD062355C59F1034A847C3250EF. Verified identity, v2 signing, installed as .qa update on V2556 with matching installed SHA-256. First LAN pass 17 snapshots checked.

G · release from 092da51. Run once with the existing low-memory ARM64 command without -PpaskulitanQA. See .expo/release-v04.log, never restart a progressing build. QA checks to resume on the Vivo as soon as available. Verify identity com.paskulitan.app, name 0.4.0, code 3 and v2 signer fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c. Verify scripts/check-apk.py, copy to releases/Paskulitan-v0.4.apk and update via adb install -r. Preserve existing release sessions.

## Owner polish · after 092da51
The initial release finished in 15m21s and is preserved as .expo/pre-polish-040.apk. Superseded before install by the owner's UI request. Target now 0.4.1, code 4. Shared transport, Live sheet, cleaner about, licenses, folded parol and five light settings. Run the patched QA APK first, then the patched release. Do not install the earlier output. Preserve phone data.

0.4.1 prebuild automatically regenerated the ignored Android tree. Restored the package.json android script and ran scripts/prepare-android.mjs. Verified generated version 0.4.1 code 4, QA property, CMake path guard and exact debug certificate SHA-256. Reuse these folders. Typecheck, Expo lint, PCM and 27 focused tests passed.

Polish checkpoint 574d196. 131/131 tests (21 suites) passed in .expo/all041.log. QA ARM64 started about 15:01 Manila with -PpaskulitanQA. See .expo/qa041.log. Check for completion before rebuilding. Verify code 4 and matching v2 certificate, install with -r and retest. Final release will use .expo/release-v041.log and releases/Paskulitan-v0.4.1.apk.

15:57 Manila. QA log .expo/qa041.log reached R8. The release command waits for QA BUILD SUCCESSFUL and preserves .expo/qa041.apk before building .expo/release-v041.log. QA install is queued behind package and signer checks. Preserve existing processes. Check both logs and installed versions before resuming.

QA completed in 56m56s and installed at 15:58 with matching hash. Physical UI, lights, play and freeze, Trip elimination and undo, Stop Dance completion, recovered Bayong reveal and LAN Edge retest passed. Evidence docs/qa-041 and .expo/evidence. Main ARM64 build started at 15:58. See .expo/release-v041.log. Final copy, validation and adb install -r are queued in session 53763 after success. Verify installed hash and retained Henyo Resume before final commit.

## Delivered · 574d196 plus verification records
Release successful in 24m07s. APK releases/Paskulitan-v0.4.1.apk, installed and hash verified 16:22:45 Manila, past 16:00 target. All queued processes completed. Main app launched and retained English and Henyo Resume. Disabled only the separate QA package after testing to avoid a duplicate icon. Re-enable with adb shell pm enable --user 0 com.paskulitan.app.qa before future isolated tests. No build pending. See PHASE_2_2_REPORT.md. Next owner review on the phone, especially speaker sound.
