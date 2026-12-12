---
name: paskulitan-ux
description: Paskulitan's interaction and accessibility rules for a shared phone at a noisy multi-generational party - flows, touch targets, host and player roles, interruptions, Android back behavior, TalkBack and font scaling. Use when designing or reviewing any screen flow, game setup, in-game control, navigation structure, empty or error state, or accessibility concern. For visual styling use paskulitan-design.
---

# Paskulitan UX

## Who and where

Assume all of these at once:

- One phone, passed around or held up by a host.
- Players aged about 7 to 80, many of whom did not install the app and will never read instructions.
- Loud room, uneven light, greasy fingers, a drink in the other hand.
- No internet, low battery, cheap Android phone.

## Owner checks
Verify concentric geometry during rotation and at narrow widths. Keep major host controls reachable with large fonts and an open keyboard. Confirm additions beside the input. Physical party games follow the MC. Never choose a scorer, elimination or music stop for the host.

## Core flow rules

- Open to playing in **3 taps or fewer**. No accounts, sign-in, onboarding carousel, or permission prompts before first play.
- Rules fit on one screen, in plain words, with an example. Always skippable and reachable again mid-game.
- Every setup option has a good default. "Start" works without touching anything.
- Between players, show a handoff screen ("Pass to ...") so secrets are not revealed.
- The host can pause, undo the last score, skip an item, and end the game at any point.
- Mis-taps are cheap: prefer undo over confirmation dialogs.

## Interruptions

- A call, screen lock, or app switch **pauses** timers and keeps all state. Resume where it left off.
- Process death on low-RAM phones is normal: offer to resume the last session on next launch.
- Android back button/gesture: goes up one level; during a live round it opens pause, never silently quits.
- Keep the screen awake during active rounds only.

## Touch and reading distance

- Touch targets at least 48x48 dp; primary in-game actions at least 64 dp tall and full width or half width.
- Destructive or round-ending actions are physically away from the frequently tapped ones.
- Words, timers, and scores that a group reads must be legible from about 2 m.
- Primary controls sit in the lower half for one-handed use.
- Gestures (swipe, tilt, shake) are shortcuts only. Each has a visible button equivalent.

## Accessibility (required, not polish)

- Every touchable has an `accessibilityRole` and a localized `accessibilityLabel` when its text is not self-describing.
- TalkBack order follows the visual order; decorative art is hidden from it.
- Layouts survive font scale 1.5x without clipping; do not set `allowFontScaling={false}` on body text. Oversized display text may cap with `maxFontSizeMultiplier`.
- Never convey meaning by color, sound, or vibration alone. Time's up = text + color change + sound + haptic.
- Respect reduced motion. No flashing more than 3 times per second.
- Text contrast per the table in `paskulitan-design`.

## States

Everything is local, so there are no loading spinners for content. Do design: first launch with no history, too few players, content deck exhausted, and corrupted saved data (reset with a friendly message, never crash).

## Navigation

Shallow: home → game setup → play → results, with "play again" as the primary results action. Use the native stack (`expo-router`); no tab bar unless there are three or more truly peer sections.
