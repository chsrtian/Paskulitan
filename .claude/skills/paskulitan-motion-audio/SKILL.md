---
name: paskulitan-motion-audio
description: Paskulitan's motion budget, celebration moments, sound effects, music, haptics, and audio asset licensing on entry-level Android. Use when adding any animation, transition, confetti, countdown, sound, music, vibration, or audio file. For how to implement animation in Reanimated, follow expo-animation after this.
---

# Paskulitan Motion and Audio

This skill decides **whether and how much**. `expo-animation` covers implementation.

## Where the delight goes

| Moment | Motion | Sound | Haptic |
|---|---|---|---|
| Winner reveal, raffle result | Full celebration (up to 2.5 s, skippable by tap) | Fanfare | Success |
| Countdown 3-2-1 | One punchy scale per number | Tick | Light |
| Last 10 seconds | Color change, gentle pulse | Tick | none |
| Time's up | Single hard cut to full-screen state | Gentle cadence | Medium |
| Correct / pass | Under 150 ms | Short distinct pair | Light |
| Navigation, settings, lists | Native default only | none | none |

## Low-end budget

- Only `transform` and `opacity`, on the UI thread.
- Celebration: at most about 40 moving views. Unmount them when done.
- No blur, animated shadows, video backgrounds, or unbounded idle work. Pause optional seasonal effects offscreen.
- Lottie or Skia only if a specific moment cannot be done with Reanimated, and the user accepts the size cost.
- Never block input on an animation.
- Reduced motion: replace celebration movement with a static winner frame and a fade.

## Audio

- Use `expo-audio` (`expo-av` is retired). Check the API against the project's SDK docs.
- All audio is bundled. Current effects (`tick`, `pop`, `fanfare`) are synthesized by `scripts/generate-assets.mjs`; play them through `src/services/audio.ts`, which honors the mute setting and mixes with other apps.
- Effects under 1 s and mono; measure compressed dance music separately. Harsh SFX are prohibited. Drive visual and sound feedback from one accepted event. Preload critical cues and check on speaker.
- A persistent mute toggle is reachable from every game screen and is remembered.
- Silence must be fully playable: every sound has a visual equivalent.
- Stop audio when the app backgrounds. Do not fight a karaoke or party playlist: short effects only by default, background music off unless the user turns it on.

## Licensing

- Allowed: self-made, or CC0 / public-domain with proof. Record file, source URL, and license in `assets/ATTRIBUTION.md` before committing the asset.
- Treat Filipino Christmas songs as **copyrighted** (recordings and compositions) unless proven otherwise. No clips, covers, or ringtone-style renditions.
- No paid sound libraries.

## Verify

Feel and audio latency are judged on a release build on a real low-end phone, with the phone speaker, in a noisy room. State plainly when this has not been done.
