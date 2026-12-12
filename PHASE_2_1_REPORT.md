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
[Reference decisions](docs/PHASE_2_1_REFERENCES.md) • [Attribution](assets/ATTRIBUTION.md) • [Track credits](assets/MUSIC.md)

- 20 new instrumental tracks, 15,628,300 bytes, 54–75 seconds each, about 21 minutes total. One original arrangement of the historical Jingle Bells tune and 19 original compositions. No third-party recordings. The old Kanto and Plaza loops were removed. Focus remains for Trivia.
- All 18 earlier effects were regenerated and a separate clock added. 19 mono PCM effects occupy 493,220 bytes vs 386,584 previously. New synthesis uses shaped attacks and decays. Old urgent energy above 2 kHz measured 12.45%, new under 0.01%. No listening inference. Scripts in scripts/cues.py and scripts/playlist.py use NumPy and local FFmpeg for music.
- Woven bags and festive chairs plus ambient artwork are inline vectors and views, no new image files. The two illustration modules total 4,915 source bytes and ship inside Hermes. Added Expo Document Picker 58.0.5. File System, Linking and Asset were already installed as indirect dependencies.

## Verification in progress
The original releases/Paskulitan-v0.2.apk is 37,966,776 bytes. SHA-256 E0E9F27826C0B55A608E99CA8FDB36FAB95B287E7BEE6F7836D93AA42D2DECC0.
