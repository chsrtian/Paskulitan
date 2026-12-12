---
name: paskulitan-quality
description: Paskulitan's definition of done - test strategy, performance and size budgets for entry-level Android, offline verification, accessibility checks, and dependency review. Use before declaring any feature complete, when adding a dependency, preparing a build, or investigating slowness or app size.
---

# Paskulitan Quality

Use `verification-before-completion` for the evidence rule, `systematic-debugging` for bugs, `vercel-react-native-skills` for performance techniques.

## Checks (once the app is scaffolded)

```
npx tsc --noEmit
npx expo lint
npx jest
npx expo-doctor
```

If a command is not set up yet, say so; do not report it as passing.

## What to test

| Layer | How |
|---|---|
| Game logic, rng, timers, persistence | Jest, test first, no rendering |
| Key flows (setup → play → results) | `jest-expo` + React Native Testing Library, queried by role/label |
| Translations | Type check enforces matching keys |
| Visual layout, motion, audio | On a device; screenshots, not unit tests |

## Budgets (targets, to be calibrated on the first real build)

- Reference device: about 3 GB RAM or less, 720p, older Android.
- Cold start to usable home: under 3 s.
- Release APK per ABI: under 40 MB.
- No dropped-frame stutter during countdown or celebration.
- Images sized to display size; no asset over 300 KB without a reason.

Measure on a release build. Expo Go and dev builds do not count.

## Offline gate

With airplane mode on, from a fresh install: launch, play every game to the end, switch language, close and resume. No network requests, remote fonts, remote images, analytics, or update checks.

## Dependency gate

Before adding a package, answer all:

1. Can React Native or an already-installed Expo package do this?
2. Is it free, openly licensed, and usable with no account or key?
3. Does it work fully offline?
4. What does it add to app size, and does it need a custom native build?

Install with `npx expo install` so versions match the SDK. Record the reason in the commit or summary.

## Device pass before "done" on UI

- TalkBack can complete the flow.
- Font scale 1.5x and the smallest screen: nothing clipped.
- Android back behaves per `paskulitan-ux`.
- Background the app mid-round, return: paused, state intact.
- Reduced motion and mute both respected.

Report which of these were actually run and which still need a physical device.

## Physical party testing

Use a separate QA package for synthetic physical sessions. Scope ADB to the app and check focus before input. Verify the signed upgrade and browser payloads separately. A USB-forwarded receiver is not evidence of Wi-Fi compatibility.
