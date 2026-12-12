---
name: paskulitan-localization
description: Filipino, Taglish, English and Bisaya copy and string handling for Paskulitan - tone of voice, translation structure, text length, name and peso formatting, and cultural fit. Use when writing or changing any user-visible text, accessibility label, game content, or language setting.
---

# Paskulitan Localization

## Languages

- Approved: `fil` (default; natural conversational Filipino, light Taglish), `en`, and `ceb` (Bisaya/Cebuano).
- Each language is listed in its own name in Settings (Filipino, English, Bisaya).
- Bisaya copy is a draft until a native speaker reviews it. Other languages are out of scope until asked; nothing may assume a fixed number of locales.

## Strings

- No user-visible literals in components, including accessibility labels.
- Typed dictionaries in `src/i18n/`: `fil.ts` defines the shape; `en.ts` and `ceb.ts` are typed `Dictionary` so a missing key fails the type check. `i18n.test.ts` also checks empty strings and matching `{placeholders}`. No i18n library until this stops being enough.
- Screens read copy with `const { d, f } = useI18n()`: `d.raffle.start`, `f(d.raffle.removed, { name })`.
- Interpolate with named parameters (`{name}`), never by concatenating fragments. Filipino word order differs.
- Plurals: write separate phrasings; English `+ "s"` logic does not apply.
- The app always starts in Filipino; the user's choice in Settings persists.

## Voice

A funny, welcoming tita or tito hosting the party: warm, brief, never mocking the loser.

- Write how people actually talk: "Game na!", "Ulit!", "Sino'ng taya?"
- Avoid textbook or machine-translated Filipino ("Pindutin ang pindutan upang magpatuloy").
- Common English game words are fine when Filipinos say them that way ("score", "team", "timer").
- Buttons are short verbs. Instructions are one sentence each.
- Include lolos and lolas: no internet slang that only teens understand in essential UI.

## Layout

- Filipino often runs noticeably longer than English. Design and check with the `fil` strings at font scale 1.5x.
- Never fix widths around English text.

## Data

- Names: accept `ñ`, accents, spaces, apostrophes, and nicknames ("Jun-Jun", "Ma. Cristina"). Trim only; do not force capitalization.
- Money (exchange-gift budgets, prizes): `₱1,000`. Verify any `Intl` formatting on a real Android build, or format manually.

## Cultural fit

- Christmas here is family, food, faith, and games. Keep religious references respectful and optional.
- No jokes about bodies, skin color, accents, regions, gender, or money.

## Review

Mark new or changed Filipino copy for the user to check as a native-sounding read. Do not claim translations are verified.
