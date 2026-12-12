# Paskulitan v0.3 • Android test candidate

## Changes
- Raffle uses one centered SVG coordinate system and square rotation surface. Bulk entry, inline feedback, clear confirmation, edit, winner exclusion and a pending-write guard keep the host in control. Selection stays seeded and uniform.
- Game Show requires a contestant tap. The ledger records contestant, board, answer and points. Incorrect awards zero. Undo can reopen the preceding board. Confirm the first score at or above the target (default 100) before Party Manager counts it.
- Pinoy Henyo uses the round deadline for normal ticks and the 10–1 low pulse. Pause silences effects. Settings includes sound preview, music and effect levels, mute, haptics, motion and seasonal controls.
- Stop Dance and Trip to Jerusalem share one manual transport. No timed freeze. Trip needs one elimination per stop. Undo before restarting or confirming the last player. Free dance needs no names. Native multiple selection copies files into app documents, deduplicates by content and deletes only app copies.
- Pamasko o Bayong commits a shuffled inventory before each pick. Host can revise a guaranteed offer. Confirm either outcome. Each extra round reserves another gift so at least three bags remain available. Prize values can be entered alongside descriptions. No transactions.
- Trivia centers both scores above choices and shows source domains. Bring Me now has 210 prompts including 60 Kulitan entries. Home drops duplicate availability labels and adds optional falling lights, snow and glowing parol. The animation stops on blur, background or reduced motion.
- No SQL migration required. Version 2 rows and party IDs stay in place. Retired games keep archived history. Gift pairs stay private. Pre-change unfinished Show and Dance sessions are archived because their rules changed. Finished results remain available.

## Assets
[Reference decisions](../../docs/PHASE_2_1_REFERENCES.md) • [Attribution](../../assets/ATTRIBUTION.md) • [Track credits](../../assets/MUSIC.md)

- 20 new instrumental tracks, 15,628,300 bytes, 54–75 seconds each, 21 minutes 9 seconds total. One original arrangement of the historical Jingle Bells tune and 19 original compositions. No third-party recordings. The music selector no longer offers Kanto or Plaza. Focus remains for Trivia.
- All 18 earlier effects were regenerated and a separate clock added. 19 mono PCM effects occupy 493,220 bytes vs 386,584 previously. New synthesis uses shaped attacks and decays. Old urgent energy above 2 kHz measured 12.45%, new under 0.01%. No listening inference. Scripts in scripts/cues.py and scripts/playlist.py use NumPy and local FFmpeg for music.
- Woven bags and festive chairs plus ambient artwork are inline vectors and views, no new image files. The two illustration modules total 4,915 source bytes and ship inside Hermes. Added Expo Document Picker 58.0.5. File System, Linking and Asset were already installed as indirect dependencies.

## Verification
The original releases/Paskulitan-v0.2.apk is 37,966,776 bytes. SHA-256 E0E9F27826C0B55A608E99CA8FDB36FAB95B287E7BEE6F7836D93AA42D2DECC0.

- TypeScript and ESLint exit 0. Jest in band passed all 110 tests across 17 suites including deck and language checks, narrow component flows, real SQLite, Show attribution, correction and recovery, mocked music interruption and copy persistence. Expo Doctor passed 19 of 20 checks. The existing Expo 58.1.2, Router 58.0.35 and SQLite 58.0.18 differ from recommendations. Node 24.2 emitted engine warnings.
- Checked 20 active WAV files and decoded all 20 AAC tracks with FFmpeg. Maximum decoded music peak 0.758, RMS range −21.58 to −18.18 dBFS. No sample clipping detected. No subjective listening or speaker latency measurement.
- One ARM64 release build of 4621f39 succeeded in 23 minutes on 12 December 2026. 532 tasks, 66 executed and 466 up to date. Log .expo/release-v03.log. Output timestamp 12:36:58 Manila. ZIP integrity, ARM64 ABI, Hermes header, picker reference and all 40 current audio hashes verified with scripts/check-apk.py.
- Android build tools verified com.paskulitan.app, version 0.3.0, code 2 and APK Signature Scheme v2. Same Android Debug certificate as v0.2, SHA-256 fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c. Test signing only.

**C:\Users\PC\Paskulitan\releases\Paskulitan-v0.3.apk**
53,796,328 bytes (51.3 MiB, up from 36.2 MiB). Copy matches Gradle output.
SHA-256 `A0C6A27501491DBABFB61C3BB13478F1E671C428BD6DD8A3AE49043EF500DB92`

APK growth 15,829,552 bytes. New music contributes 15,628,300, effects add 106,636 and Hermes adds 74,756. Compressed DEX increased 4,235 bytes overall, with no native library or PNG byte increase. The remaining difference is packaging and other resources. The incremental build retained 972,888 bytes of unused v0.2 Kanto and Plaza WAVs. Their hashes match v0.2 and neither name occurs in Hermes. The verifier reports these two exceptions and rejects other unexpected audio.

## Device review
ADB listed no device. Installation, data retention on the Vivo Y05, offline play, TalkBack, keyboard, focus interruptions, speaker comfort and performance remain unverified. A static React Native Web sheet in .expo/layout.png was inspected for geometry and spacing with mocked insets, disabled motion and placeholder native icons. It covers wheels at 2, 3, 6, 9 and 20 entries and several game screens. The render and simulated 1.5× text tests cannot establish Android visual acceptance. Filipino and Cebuano copy still needs native-speaker review.

Install over v0.2 using Update. If Android refuses, keep the existing app and capture the message. Check old parties first, then switch to airplane mode. Alternate Capiz and Parol awards and undo one before confirming. Try raffle bulk names and spins, listen through the last ten Henyo seconds, freeze and resume a local song, restart and replay it in Trip. Check Bayong offers and secret recovery. Review Trivia, Kulitan and motion settings on small and enlarged text.
