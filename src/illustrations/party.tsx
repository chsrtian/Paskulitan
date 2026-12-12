import Svg, { Path, Rect, Circle, G, Polygon } from 'react-native-svg';
import { palette as p } from '@/theme';
import { starPoints } from './shapes';

export function Bayong({ index, selected }: { index: number; selected: boolean }) {
  const ribbon = [p.sili, p.dahon, p.gabi][index % 3];
  return (
    <Svg width="100%" height={118} viewBox="0 0 108 124" accessible={false}>
      {selected && (
        <>
          <Circle cx={54} cy={68} r={53} fill={p.parol} opacity={0.15} />
          <Circle cx={54} cy={68} r={46} fill={p.parol} opacity={0.16} />
        </>
      )}
      <Path d="M30 51 Q24 7 53 7 Q83 7 78 51" stroke={p.parolEdge} strokeWidth={7} fill="none" />
      <Path d="M30 51 Q24 7 53 7 Q83 7 78 51" stroke={p.capiz} strokeWidth={2} fill="none" />
      <Path d="M7 38L15 109Q54 119 93 109L101 38Z" fill={p.parolEdge} />
      {Array.from({ length: 6 }, (_, y) => (
        <G key={y} transform={'translate(' + (10 + y) + ' ' + (43 + 11 * y) + ') scale(' + (1 - y * 0.022) + ' 1)'}>
          {Array.from({ length: 7 }, (_, x) => (
            <Path
              key={x}
              d={'M' + x * 12 + ' 0l6 4 6-4v7l-6 4-6-4Z'}
              fill={(x + y) % 2 ? p.capiz : p.parol}
              opacity={(x + y) % 2 ? 0.77 : 1}
            />
          ))}
        </G>
      ))}
      <Rect x={5} y={34} rx={5} width={98} height={11} fill={ribbon} />
      <Path d="M52 41L30 81L44 76L50 88L57 44L67 87L73 76L86 80L57 40Z" fill={ribbon} />
      <Circle cx={54} cy={46} r={16} fill={p.gabi} stroke={p.capiz} strokeWidth={2} />
      <Polygon points={starPoints(54, 46, 13, 6)} fill={p.parol} />
    </Svg>
  );
}
export function Chairs() {
  return (
    <Svg width="100%" height={96} viewBox="0 0 270 100" accessible={false}>
      {[0, 1, 2].map((i) => (
        <G key={i} transform={'translate(' + (14 + 85 * i) + ' ' + (i === 1 ? 0 : 10) + ')'}>
          <Path
            d="M9 87L14 51V16Q14 4 31 4Q52 4 52 16V51L58 87M15 72H54"
            fill="none"
            stroke={p.parolEdge}
            strokeWidth={6}
          />
          <Rect x={9} y={6} width={48} height={32} rx={10} fill={p.capiz} />
          <Rect x={3} y={46} width={61} height={12} rx={5} fill={p.siliLight} />
          <Polygon points={starPoints(33, 22, 14, 6)} fill={p.sili} />
        </G>
      ))}
    </Svg>
  );
}
