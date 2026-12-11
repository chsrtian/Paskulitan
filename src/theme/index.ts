import { Platform } from 'react-native';

export { colors, palette } from './colors';

/** 4pt grid with steps that differ enough to show grouping. */
export const space = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  pill: 999,
} as const;

/** Display face: titles and fixed copy only. It has ñ/Ñ but no ₱, so user-typed text uses `body`. */
export const fonts = {
  display: 'LilitaOne_400Regular',
  body: Platform.select({ android: 'sans-serif', default: undefined }),
  bodyBold: Platform.select({ android: 'sans-serif-black', default: undefined }),
} as const;

export const type = {
  caption: { fontSize: 14, lineHeight: 20 },
  body: { fontSize: 18, lineHeight: 26 },
  label: { fontSize: 20, lineHeight: 26 },
  title: { fontSize: 30, lineHeight: 36 },
  display: { fontSize: 44, lineHeight: 50 },
  hero: { fontSize: 64, lineHeight: 70 },
} as const;

/** Offset solid edge used instead of soft shadows (cheap on low-end GPUs). */
export const depth = {
  edge: 5,
  edgeSmall: 3,
} as const;

export const touch = {
  min: 48,
  primary: 64,
} as const;

export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
  spinMs: 5200,
  celebrationMs: 2400,
} as const;
