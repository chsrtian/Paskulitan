import { signTones } from '@/catalog/games';
import { palette } from './colors';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('text contrast (WCAG AA, 4.5:1)', () => {
  const textPairs: [string, string, string][] = [
    ['capiz on gabi', palette.capiz, palette.gabi],
    ['capiz on gabiRaised', palette.capiz, palette.gabiRaised],
    ['capiz on gabiDeep', palette.capiz, palette.gabiDeep],
    ['capizMuted on gabi', palette.capizMuted, palette.gabi],
    ['capizMuted on gabiRaised', palette.capizMuted, palette.gabiRaised],
    ['parol on gabi', palette.parol, palette.gabi],
    ['parol on gabiRaised', palette.parol, palette.gabiRaised],
    ['tinta on parol', palette.tinta, palette.parol],
    ['tinta on capiz', palette.tinta, palette.capiz],
    ['capiz on sili', palette.capiz, palette.sili],
    ['capiz on dahon', palette.capiz, palette.dahon],
  ];

  it.each(textPairs)('%s', (_, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(Object.entries(signTones))('sign tone %s ink on face', (_, tone) => {
    expect(contrast(tone.ink, tone.face)).toBeGreaterThanOrEqual(4.5);
  });
});
