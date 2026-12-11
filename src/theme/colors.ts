/**
 * "Pista sa kanto" palette. Brand colors deliberately override Material You dynamic color.
 * Contrast pairs are listed in .claude/skills/paskulitan-design.
 */
export const palette = {
  gabi: '#14213D',
  gabiDeep: '#0B1428',
  /** Raised surface on gabi (rows, fields). capiz on it is 12.4:1. */
  gabiRaised: '#1F2E50',
  /** Pressed state of gabiRaised rows and chips. */
  gabiPressed: '#273A63',
  capiz: '#FFF4DE',
  capizMuted: '#C9BFA8',
  capizEdge: '#B9AD92',
  /** Pressed state of capiz buttons. */
  capizPressed: '#EDE0C4',
  /** Placeholder text inside fields. */
  capizFaint: '#9A927F',
  /** Error text on dark surfaces (sili is too dark for text). */
  siliLight: '#FF8A80',
  parol: '#FFB627',
  parolEdge: '#B87A00',
  sili: '#B3261E',
  siliEdge: '#6E140F',
  dahon: '#1B6B41',
  dahonEdge: '#0C3A22',
  tinta: '#1A1A1A',
  hairline: 'rgba(255, 244, 222, 0.16)',
  scrim: 'rgba(11, 20, 40, 0.94)',
} as const;

/** Semantic roles. Components use these, not raw palette names, where a role exists. */
export const colors = {
  background: palette.gabi,
  backgroundDeep: palette.gabiDeep,
  surface: palette.gabiRaised,
  text: palette.capiz,
  textMuted: palette.capizMuted,
  accent: palette.parol,
  onAccent: palette.tinta,
  danger: palette.sili,
  dangerText: palette.siliLight,
  placeholder: palette.capizFaint,
  pressed: palette.gabiPressed,
  success: palette.dahon,
  separator: palette.hairline,
  scrim: palette.scrim,
} as const;
