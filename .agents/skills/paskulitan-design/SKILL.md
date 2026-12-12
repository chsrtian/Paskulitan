---
name: paskulitan-design
description: Paskulitan's visual identity - Filipino Christmas art direction, color palette, typography, shape, iconography, illustration, and the anti-generic-UI bar. Use when designing or restyling any screen, component, icon, splash, or theme token in this project. For token file structure use expo-design-system; for motion and sound use paskulitan-motion-audio; for flows and accessibility use paskulitan-ux.
---

# Paskulitan Design

This skill decides **what it looks like**. `expo-design-system` decides where tokens live and how components are shaped.

Status: **approved by the owner (Phase 1).** Tokens live in `src/theme/`; contrast pairs are enforced by `src/theme/contrast.test.ts`.

## Art direction: "Pista sa kanto"

A neighborhood Christmas party at night in the Philippines: capiz parol light, banderitas strung across the street, hand-painted signage, a karaoke corner. Warm, loud, communal, handmade.

Draw from: parol geometry (five-point star, radiating ribs, tassels), capiz shell panels, banderitas, banig weave, jeepney and sari-sari signwriting, Noche Buena table food, Simbang Gabi pre-dawn sky.

Never use: snow, snowflakes, pine forests, reindeer, chimneys, or other temperate-climate Christmas shorthand. Santa is not the hero.

## Palette

Brand colors are intentional and override platform dynamic color (Material You) for app surfaces.

| Token | Hex | Role |
|---|---|---|
| `gabi` | `#14213D` | Primary background (night sky) |
| `gabiDeep` | `#0B1428` | Recessed areas, timer backdrop |
| `capiz` | `#FFF4DE` | Primary text on dark; light surfaces |
| `gabiRaised` | `#1F2E50` | Raised surfaces on gabi: fields, rows, secondary buttons |
| `capizMuted` | `#C9BFA8` | Secondary text on dark |
| `parol` | `#FFB627` | Primary action, highlight, winner |
| `sili` | `#B3261E` | Danger, time's up, team A fill |
| `dahon` | `#1B6B41` | Success, correct, team B fill |
| `tinta` | `#1A1A1A` | Text on `parol` and `capiz` |

Measured contrast (WCAG):

| Pair | Ratio | Use |
|---|---|---|
| capiz on gabi | 14.6 | any text |
| capizMuted on gabi | 8.8 | any text |
| parol on gabi | 9.1 | any text |
| tinta on parol | 9.9 | any text |
| tinta on capiz | 16.0 | any text |
| capiz on sili / dahon | 6.0 | any text |
| sili / dahon on gabi | 2.4 | **forbidden** for text or meaningful icons; use as filled blocks with capiz content, plus a capiz edge if the block boundary matters |
| parol on capiz | 1.6 | **forbidden** |

Red and green are never the only difference between two things. Pair with a label, shape, or position.

## Type

- Body and UI: system Roboto. Zero bytes, correct scaling.
- Display: **Lilita One** (OFL, 27 KB, `@expo-google-fonts/lilita-one`). It has `ñ`/`Ñ` but **no `₱`**, so it is for titles and fixed copy only. Anything a user types (names, prizes) renders in the system font. Keep to this one display face.
- Scale (sp): 14 caption, 18 body, 22 label/button, 32 title, 48 display, 96+ for words and timers read across a room.
- Tabular figures for scores and timers.

## Shape and layout

- 4pt spacing grid with clearly different steps (8 / 16 / 32), not 16 everywhere.
- Depth comes from flat color blocking and offset solid edges (`depth.edge`, `*Edge` colors), not soft drop shadows. Pressing a button pushes its face onto the edge: instant, no animation frames.
- One signature shape family from the parol and banderitas (points, pennant cuts), used sparingly on headers, winners, and primary actions.
- One dominant action per screen.

## Iconography and art

- One icon family (Material via an Expo-supported package). Emoji are never UI icons.
- Custom art is flat vector drawn in code: `src/illustrations/` (parol, banderitas, kanto street, mini wheel) and `scripts/generate-assets.mjs` (icon, splash). Original or CC0 only; record any new source in `assets/ATTRIBUTION.md`.

## Anti-generic gate

Reject the screen if any of these are true:

1. Swap the logo and it could be any quiz, fitness, or fintech app.
2. Purple/blue gradient hero, glassmorphism, blur, or glow decoration.
3. A stack of identical rounded white cards.
4. Centered title, subtitle, and button with nothing that says Filipino Christmas.
5. Emoji standing in for illustration or icons.
6. Decoration that competes with the word, timer, or score the players need.

## Using other design sources

`ui-ux-pro-max` and `frontend-design` are web-oriented: borrow ideas (composition, type pairing, color reasoning), never CSS, Tailwind, DOM, hover, or their code. Finish with the `native-slop.md` review in `expo-design-system`.
