import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect, G } from 'react-native-svg';
import { palette as p } from '@/theme';
import type { Kind } from '@/games/night/logic';

/** Original stage sets in a fixed viewBox, kept out of the accessibility tree. */
export const NightStage = memo(function NightStage({ kind }: { kind: Kind }) {
  const theater = kind === 'charades',
    quiz = kind === 'gameshow' || kind === 'trivia';
  const face = theater ? p.sili : kind === 'bringme' || kind === 'bingo' ? p.dahon : p.parol;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      <Svg viewBox="0 0 340 240" width="100%" height="100%" preserveAspectRatio="none">
        <Rect width="340" height="240" fill={p.gabiDeep} />
        {kind === 'stopdance' ? (
          <G>
            {[0, 1, 2, 3].map((i) => (
              <Path
                key={i}
                d={'M' + (20 + 100 * i) + ' 0 L' + (125 + 30 * i) + ' 220 H' + (45 + 25 * i) + ' Z'}
                fill={[p.siliLight, p.parol, p.dahon, p.capiz][i]}
                opacity={0.26}
              />
            ))}
            {Array.from({ length: 17 }, (_, i) => (
              <Rect
                key={i}
                x={i * 20 + 2}
                y={215 - ((i * 17) % 45)}
                width={16}
                height={25 + ((i * 17) % 45)}
                fill={[p.parol, p.siliLight, p.capiz, p.dahon][i % 4]}
                opacity={0.7}
              />
            ))}
          </G>
        ) : kind === 'monito' ? (
          <G>
            <Path d="M12 55 H328 V211 H12Z" fill={p.capizEdge} />
            <Path d="M12 55 L170 166 328 55" fill={p.capiz} />
            <Path d="M12 210 L142 120 170 141 198 120 328 210" fill={p.capiz} />
            <Circle cx={170} cy={137} r={29} fill={p.sili} />
            <Circle cx={170} cy={137} r={23} stroke={p.parol} strokeWidth={2} fill={p.sili} />
            <Path
              d="M170 116 L175 131 191 131 178 141 183 156 170 147 157 156 162 141 149 131 165 131Z"
              fill={p.parol}
            />
          </G>
        ) : (
          <>
            {[0, 1].map((i) => (
              <G key={i} transform={i ? 'translate(340 0) scale(-1 1)' : undefined}>
                <Path d="M30 0 L250 240 H90Z" fill={face} opacity={0.12} />
                {theater ? (
                  <>
                    <Path d="M0 0 H146 Q100 96 38 148 L64 240 H0Z" fill={p.sili} />
                    <Path d="M0 0 H68 Q56 90 18 141 L34 240 H0Z" fill={p.siliEdge} />
                    <Path d="M0 141 L44 136 L43 152 L0 156Z" fill={p.parol} />
                  </>
                ) : (
                  <>
                    <Path
                      d="M8 65 L50 18 H154 L146 27 H56 L16 72 V184 L45 214 H154 L145 223 H39 L8 192Z"
                      fill={face}
                      opacity={0.7}
                    />
                    {Array.from({ length: 6 }, (_, j) => (
                      <Circle key={j} cx={28} cy={77 + j * 19} r={4} fill={j % 2 ? p.capiz : p.parol} />
                    ))}
                  </>
                )}
              </G>
            ))}
            {quiz && <Path d="M120 32 L170 11 220 32 170 53Z M120 208 L170 187 220 208 170 229Z" fill={p.parol} />}
          </>
        )}
      </Svg>
    </View>
  );
});
