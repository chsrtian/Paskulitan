import { memo, type ReactElement } from 'react';
import Svg, { Circle, G, Path, Polygon, Rect } from 'react-native-svg';

import { createRng } from '@/engine/rng';
import { palette } from '@/theme';
import { quadPoint, starPoints } from './shapes';

const HOUSE = ['#0B1428', '#0E1931', '#101D38'];
const BULBS = [palette.parol, palette.sili, palette.capiz, palette.dahon];

/**
 * Night street corner: row houses with lit windows and small parols, a sari-sari store
 * with a striped awning, and a string of Christmas lights. Layout is seeded so it is
 * stable for a given width.
 */
export const Kanto = memo(function Kanto({ width, height = 150 }: { width: number; height?: number }) {
  const rng = createRng(1225);
  const ground = height - 6;
  const parts: ReactElement[] = [];
  let x = -10;
  let i = 0;

  while (x < width + 10) {
    const isStore = i === 2;
    const w = isStore ? 92 : 52 + rng.int(34);
    const h = isStore ? 62 : 54 + rng.int(46);
    const top = ground - h;
    const fill = HOUSE[i % HOUSE.length];
    parts.push(
      <G key={`h${i}`}>
        <Rect x={x} y={top} width={w} height={h} fill={fill} />
        {!isStore && <Polygon points={`${x - 4},${top} ${x + w / 2},${top - 18 - rng.int(10)} ${x + w + 4},${top}`} fill={fill} />}
      </G>,
    );
    if (isStore) {
      const stripes = 6;
      for (let s = 0; s < stripes; s++) {
        parts.push(
          <Rect key={`a${s}`} x={x + (s * w) / stripes} y={top + 10} width={w / stripes} height={14} fill={s % 2 ? palette.capiz : palette.sili} />,
        );
      }
      parts.push(<Rect key="counter" x={x + 10} y={top + 30} width={w - 20} height={22} fill={palette.parol} opacity={0.85} />);
    } else {
      const cols = w > 70 ? 2 : 1;
      for (let c = 0; c < cols; c++) {
        const wx = x + (w / (cols + 1)) * (c + 1) - 8;
        const wy = top + 14;
        const lit = rng.float() > 0.25;
        parts.push(<Rect key={`w${i}${c}`} x={wx} y={wy} width={16} height={20} rx={2} fill={lit ? palette.parol : palette.gabiRaised} opacity={lit ? 0.9 : 1} />);
        if (lit && rng.float() > 0.5) {
          parts.push(<Polygon key={`p${i}${c}`} points={starPoints(wx + 8, wy - 6, 7, 3)} fill={palette.capiz} />);
        }
      }
    }
    x += w + 2;
    i++;
  }

  // string of lights across the rooftops
  const p0: [number, number] = [-5, ground - 96];
  const p1: [number, number] = [width + 5, ground - 88];
  const ctrl: [number, number] = [width / 2, ground - 50];
  const bulbs = Math.floor(width / 18);

  return (
    <Svg width={width} height={height} accessible={false}>
      {parts}
      <Path d={`M${p0[0]},${p0[1]} Q${ctrl[0]},${ctrl[1]} ${p1[0]},${p1[1]}`} stroke="#3A4A6E" strokeWidth={1.5} fill="none" />
      {Array.from({ length: bulbs }, (_, b) => {
        const [bx, by] = quadPoint((b + 0.5) / bulbs, p0, ctrl, p1);
        return <Circle key={`b${b}`} cx={bx} cy={by + 3} r={3.2} fill={BULBS[b % BULBS.length]} />;
      })}
      <Rect x={0} y={ground} width={width} height={6} fill={palette.gabiDeep} />
    </Svg>
  );
});
