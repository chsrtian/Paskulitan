import { memo } from 'react';
import Svg, { Circle, G, Line, Polygon } from 'react-native-svg';

import { palette } from '@/theme';
import { starPoints } from './shapes';

interface ParolProps {
  size: number;
  /** Quieter version for empty states and backgrounds. */
  dim?: boolean;
}

/** The Paskulitan parol: star with capiz panes, a ring, light rays and tassels. Same art as the app icon. */
export const Parol = memo(function Parol({ size, dim }: ParolProps) {
  const cy = -10;
  const rays = [-126, -54, 18, 162].map((deg) => (deg * Math.PI) / 180);
  return (
    <Svg width={size} height={size * 1.15} viewBox="-100 -100 200 230" opacity={dim ? 0.55 : 1} accessible={false}>
      <G stroke={palette.parol} strokeLinecap="round">
        {rays.map((a, i) => (
          <Line key={i} x1={Math.cos(a) * 68} y1={cy + Math.sin(a) * 68} x2={Math.cos(a) * 88} y2={cy + Math.sin(a) * 88} strokeWidth={5} />
        ))}
        {[
          [-20, 42],
          [0, 56],
          [20, 42],
        ].map(([dx, len], i) => (
          <Line key={i} x1={dx} y1={cy + 42} x2={dx * 1.15} y2={cy + 42 + len} strokeWidth={4.5} />
        ))}
      </G>
      {[
        [-23, 42],
        [0, 56],
        [23, 42],
      ].map(([dx, len], i) => (
        <Circle key={i} cx={dx} cy={cy + 42 + len} r={6} fill={palette.sili} />
      ))}
      <Circle cx={0} cy={cy} r={60} stroke={palette.parol} strokeWidth={6} fill="none" />
      <Polygon points={starPoints(0, cy, 66, 30)} fill={palette.parolEdge} />
      <Polygon points={starPoints(0, cy - 2, 62, 27)} fill={palette.parol} />
      <Polygon points={starPoints(0, cy - 2, 36, 16)} fill={palette.capiz} />
      <Circle cx={0} cy={cy - 2} r={10} fill={palette.sili} />
    </Svg>
  );
});
