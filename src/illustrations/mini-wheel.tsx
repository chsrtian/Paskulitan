import { memo } from 'react';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';

import { palette } from '@/theme';
import { starPoints } from './shapes';

const FACES = [palette.parol, palette.dahon, palette.capiz, palette.gabi];

/** Decorative raffle wheel for the featured signboard. */
export const MiniWheel = memo(function MiniWheel({ size }: { size: number }) {
  const n = 8;
  const r = 44;
  return (
    <Svg width={size} height={size} viewBox="-56 -60 112 116" accessible={false}>
      <Circle r={52} fill={palette.siliEdge} />
      <Circle r={48} fill={palette.parolEdge} />
      {Array.from({ length: n }, (_, i) => {
        const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const a1 = a0 + (2 * Math.PI) / n;
        return (
          <Path
            key={i}
            d={`M0,0 L${r * Math.cos(a0)},${r * Math.sin(a0)} A${r},${r} 0 0 1 ${r * Math.cos(a1)},${r * Math.sin(a1)} Z`}
            fill={FACES[i % FACES.length]}
          />
        );
      })}
      <Circle r={9} fill={palette.gabi} stroke={palette.parol} strokeWidth={2.5} />
      <Polygon points={starPoints(0, 0, 6.5, 2.8)} fill={palette.parol} />
      <Polygon points="-7,-58 7,-58 0,-42" fill={palette.capiz} />
    </Svg>
  );
});
