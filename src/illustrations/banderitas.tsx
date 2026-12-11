import { memo } from 'react';
import Svg, { Path, Polygon } from 'react-native-svg';

import { palette } from '@/theme';
import { quadPoint } from './shapes';

const FLAG_COLORS = [palette.sili, palette.parol, palette.dahon, palette.capiz];

interface BanderitasProps {
  width: number;
  height?: number;
  /** How far the string sags in the middle. */
  sag?: number;
  spacing?: number;
}

/** A string of triangular fiesta flags strung across the street. */
export const Banderitas = memo(function Banderitas({ width, height = 56, sag = 22, spacing = 34 }: BanderitasProps) {
  const p0: [number, number] = [-4, 6];
  const p1: [number, number] = [width + 4, 6];
  const c: [number, number] = [width / 2, 6 + sag * 2];
  const count = Math.max(4, Math.floor(width / spacing));
  const flags = Array.from({ length: count }, (_, i) => quadPoint((i + 0.5) / count, p0, c, p1));
  const w = Math.min(13, spacing * 0.38);

  return (
    <Svg width={width} height={height} accessible={false}>
      <Path d={`M${p0[0]},${p0[1]} Q${c[0]},${c[1]} ${p1[0]},${p1[1]}`} stroke={palette.capizMuted} strokeWidth={1.5} fill="none" />
      {flags.map(([x, y], i) => (
        <Polygon
          key={i}
          points={`${x - w},${y} ${x + w},${y} ${x},${y + w * 1.9}`}
          fill={FLAG_COLORS[i % FLAG_COLORS.length]}
        />
      ))}
    </Svg>
  );
});
